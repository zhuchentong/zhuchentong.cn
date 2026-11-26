// scripts/sync-grade4a-meta.mjs
// 人教版四年级上册 元数据同步脚本
// 用法：node --env-file=.env scripts/sync-grade4a-meta.mjs
// 幂等：可重复运行
//
// 职责：
// 1. 写入 english_unit 单元标题（此前该表为空，前端只能显示 Unit N）
// 2. 清理教材修订遗留的旧词 delivery driver（教材原文为 delivery worker）
//
// 直连数据库的原因：现有 HTTP API 不支持写入单元标题与删除单词。
import process from 'node:process'
import postgres from 'postgres'

const PUBLISHER = '人教版'
const TEXTBOOK_NAME = '四年级上册'

/** 教材单元标题（取自各单元起始页） */
const UNIT_TITLES = [
  { unitNumber: 1, title: 'Helping at home' },
  { unitNumber: 2, title: 'My friends' },
  { unitNumber: 3, title: 'Places we live in' },
  { unitNumber: 4, title: 'Helping in the community' },
  { unitNumber: 5, title: 'The weather and us' },
  { unitNumber: 6, title: 'Changing for the seasons' },
]

/** 需要从本教材移除的旧词（单词, 替换后的新词） */
const LEGACY_WORDS = [
  { word: 'delivery driver', replacedBy: 'delivery worker' },
]

const connectionString = `postgres://${process.env.DATABASE_USER}:${process.env.DATABASE_PASSWORD}@${process.env.DATABASE_HOST}:${process.env.DATABASE_PORT}/${process.env.DATABASE_DB}`
const sql = postgres(connectionString)

async function main() {
  // 1. 定位教材
  const [textbook] = await sql`
    select id, publisher, name from english_textbook
    where publisher = ${PUBLISHER} and name = ${TEXTBOOK_NAME}
    limit 1
  `
  if (!textbook) {
    throw new Error(`未找到教材：${PUBLISHER}·${TEXTBOOK_NAME}`)
  }
  console.log(`教材：id=${textbook.id} ${textbook.publisher}·${textbook.name}\n`)

  await sql.begin(async (tx) => {
    // 2. 写入单元标题（position 使用 0 基序号，保证前端按单元顺序展示）
    console.log('同步单元标题…')
    for (const [index, unit] of UNIT_TITLES.entries()) {
      await tx`
        insert into english_unit (textbook_id, unit_number, title, position)
        values (${textbook.id}, ${unit.unitNumber}, ${unit.title}, ${index})
        on conflict (textbook_id, unit_number)
        do update set title = excluded.title, position = excluded.position
      `
      console.log(`  ✓ Unit ${unit.unitNumber}: ${unit.title}`)
    }

    // 3. 清理旧词
    console.log('\n清理旧词…')
    for (const legacy of LEGACY_WORDS) {
      const [row] = await tx`
        select id, word, meaning from english_word where word = ${legacy.word} limit 1
      `
      if (!row) {
        console.log(`  - ${legacy.word}：不存在，跳过`)
        continue
      }

      // 3.1 解除本教材关联
      const removedLinks = await tx`
        delete from english_textbook_word
        where textbook_id = ${textbook.id} and word_id = ${row.id}
        returning word_id
      `
      console.log(`  ✓ ${legacy.word}：解除本书关联 ${removedLinks.length} 条`)

      // 3.2 仍被其他教材引用时保留全局词，避免误删
      const [refs] = await tx`
        select count(*)::int as n from english_textbook_word where word_id = ${row.id}
      `
      if (refs.n > 0) {
        console.log(`  - ${legacy.word}：仍被其他 ${refs.n} 个教材单元引用，保留全局词`)
        continue
      }

      // 3.3 无其他引用：删除例句与单词本体
      const removedSentences = await tx`
        delete from english_word_sentence where word_id = ${row.id} returning id
      `
      await tx`delete from english_word where id = ${row.id}`
      console.log(`  ✓ ${legacy.word}：删除例句 ${removedSentences.length} 条、单词本体 1 条`)
      console.log(`    （新词请在 seed-grade4a-words.mjs 中写入：${legacy.replacedBy}）`)
    }
  })

  console.log('\n完成。')
}

main()
  .catch((err) => {
    console.error('\n✗ 执行失败:', err.message)
    process.exitCode = 1
  })
  .finally(() => sql.end())
