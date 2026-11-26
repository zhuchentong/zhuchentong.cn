// scripts/seed-grade4a-sentences.mjs
// 人教版四年级上册 课文句子批量导入脚本
// 用法：先启动 dev server (pnpm dev)，再运行：node scripts/seed-grade4a-sentences.mjs [baseURL]
// 幂等：按单元内 position 覆盖，可重复运行
//
// 数据来源：人教版（PEP）四年级上册电子课本（2024 版）
// 覆盖范围：每单元 Let's talk A/B、Read and write、Reading time（核心会话与阅读）
// 说明：电子课本页图 = 书页 + 6，句子按教材原文逐句转录并配中文翻译
import process from 'node:process'

const BASE = (process.argv[2] ?? 'http://localhost:4321').replace(/\/$/, '')

// ── 教材信息 ──────────────────────────────────────────────────────
const textbook = {
  stage: '小学',
  name: '四年级上册',
  publisher: '人教版',
  grade: '四年级',
  semester: '上',
}

// ── 各单元课文句子（[英文, 中文]）─────────────────────────────────
const units = [
  {
    unitNumber: 1,
    sentences: [
      ['You have a big family. Is this your father?', '你有一个大家庭。这是你爸爸吗？'],
      ['Yes, it is. He\'s a PE teacher.', '是的。他是一名体育老师。'],
      ['What\'s your mother\'s job?', '你妈妈做什么工作？'],
      ['She\'s a doctor.', '她是一名医生。'],
      ['Doctors are great! My father is a doctor too.', '医生真了不起！我爸爸也是医生。'],
      ['She\'s a teacher.', '她是一名老师。'],
      ['Mum and Dad are busy and tired. What can we do for them?', '爸爸妈妈又忙又累。我们能为他们做些什么？'],
      ['We can do some chores.', '我们可以做一些家务。'],
      ['I can cook.', '我会做饭。'],
      ['I can clean the room.', '我会打扫房间。'],
      ['We can also make a gift!', '我们还可以做一份礼物！'],
      ['The Double Ninth Festival is coming. What can we do for our grandparents?', '重阳节就要到了。我们能为爷爷奶奶（外公外婆）做些什么？'],
      ['Mum, you are a great nurse.', '妈妈，你是一位很棒的护士。'],
      ['You help many people.', '你帮助了很多人。'],
      ['I can help you at home!', '我可以在家帮你！'],
      ['Xiao Lin, you are still a child.', '小林，你还是个孩子。'],
      ['What can you do?', '你能做什么呢？'],
      ['Mum, I am a big boy now.', '妈妈，我现在是个大男孩了。'],
      ['I can sweep the floor.', '我会扫地。'],
      ['I can look after my baby sister too!', '我还会照顾我的小妹妹！'],
      ['How can you help your family?', '你能怎样帮助你的家人？'],
      ['My mum is a writer.', '我妈妈是一位作家。'],
      ['She writes a lot of good books.', '她写了很多好书。'],
      ['Mum is also a great cook.', '妈妈还是一位很棒的厨师。'],
      ['She can cook great food!', '她能做出美味的食物！'],
      ['Mum is very busy.', '妈妈非常忙。'],
      ['We can help her at home.', '我们可以在家帮她。'],
      ['We want to make this.', '我们想做这个。'],
      ['But now we have this!', '但是现在我们做出了这个！'],
      ['Mum is still happy!', '妈妈仍然很开心！'],
      ['She\'s a great mum!', '她是一位伟大的妈妈！'],
    ],
  },
  {
    unitNumber: 2,
    sentences: [
      ['Mum, I have a new friend.', '妈妈，我有一个新朋友。'],
      ['Really? What\'s your friend\'s name?', '真的吗？你的朋友叫什么名字？'],
      ['His name is Zhang Peng.', '他叫张鹏。'],
      ['Look! He\'s tall and strong.', '看！他又高又壮。'],
      ['He has nice short hair too.', '他还留着好看的短发。'],
      ['Yes. He\'s also kind. He often helps me.', '是的。他也很友善。他经常帮助我。'],
      ['He\'s tall and strong. He has short hair.', '他又高又壮。他留着短发。'],
      ['Let me see. He\'s tall and strong. I know! It\'s Zhang Peng.', '让我看看。他又高又壮。我知道了！是张鹏。'],
      ['Who\'s your best friend?', '谁是你最好的朋友？'],
      ['Chen Jie. She\'s funny. She often makes me smile.', '陈杰。她很有趣。她经常逗我笑。'],
      ['How about you? Who\'s your best friend?', '你呢？谁是你最好的朋友？'],
      ['My best friend is John. He\'s very kind. He often helps me with English.', '我最好的朋友是约翰。他非常友善。他经常帮助我学英语。'],
      ['Liu Jia is tall.', '刘佳个子高。'],
      ['She has long hair.', '她留着长头发。'],
      ['She often reads books with me.', '她经常和我一起读书。'],
      ['We like animal books and often share.', '我们喜欢动物书，还经常分享。'],
      ['She likes weiqi, but I like ball games.', '她喜欢下围棋，但我喜欢球类游戏。'],
      ['I often play football and basketball.', '我经常踢足球、打篮球。'],
      ['Liu Jia is kind.', '刘佳很友善。'],
      ['She always makes me smile.', '她总是逗我笑。'],
      ['We are best friends.', '我们是最好的朋友。'],
      ['What about your best friend?', '你的好朋友呢？'],
      ['Tell me about your good friend.', '给我讲讲你的好朋友吧。'],
      ['Oh, he\'s great.', '哦，他很棒。'],
      ['What does he look like?', '他长什么样？'],
      ['He has small eyes and very big ears.', '他有一双小眼睛和一对大耳朵。'],
      ['He has short legs, but his body is very long.', '他的腿很短，但身体很长。'],
      ['What do you do together?', '你们一起做什么？'],
      ['He likes the park. We often play games here.', '他喜欢这个公园。我们经常在这里玩游戏。'],
      ['Can I meet your friend?', '我能见见你的朋友吗？'],
      ['Yes. Here he comes.', '可以。他来了。'],
      ['This is my good friend!', '这是我的好朋友！'],
      ['Ha! Ha!', '哈哈！'],
    ],
  },
  {
    unitNumber: 3,
    sentences: [
      ['Good afternoon!', '下午好！'],
      ['Your neighbours are very friendly.', '你的邻居们非常友好。'],
      ['Yes, they are. There is a playground. We often play there.', '是的。这里有一个操场。我们经常在那里玩。'],
      ['That\'s nice.', '真好。'],
      ['There is also a nice park over there.', '那边还有一个漂亮的公园。'],
      ['Let\'s go and see!', '我们去看看吧！'],
      ['There is a park in your community.', '你的社区里有一个公园。'],
      ['I often play there with my friends.', '我经常和朋友们在那里玩。'],
      ['This is a library.', '这是图书馆。'],
      ['Wow! There are so many books.', '哇！这里有这么多书。'],
      ['There is a taijiquan club.', '这里有一个太极拳俱乐部。'],
      ['There is a gym too.', '这里还有一个体育馆。'],
      ['There are many people.', '这里有很多人。'],
      ['Great! Let\'s do some sports.', '太棒了！我们做点运动吧。'],
      ['There is a playground.', '这里有一个操场。'],
      ['There are books, pencils and clothes.', '这里有书、铅笔和衣服。'],
      ['My favourite place is the museum.', '我最喜欢的地方是博物馆。'],
      ['There are many old things and photos.', '那里有许多古老的东西和照片。'],
      ['I can read stories about them.', '我能读关于它们的故事。'],
      ['I can "hear" them too!', '我还能“听”到它们！'],
      ['There is also a nice shop.', '那里还有一家不错的商店。'],
      ['People buy gifts and books there.', '人们在那里买礼物和书。'],
      ['The museum is in a nice park.', '博物馆在一个漂亮的公园里。'],
      ['We often play in the park.', '我们经常在公园里玩。'],
      ['I love that museum!', '我喜欢那个博物馆！'],
      ['Hi! I\'m Peter. My family moved to Chengdu. This is my video diary.', '嗨！我是彼得。我家搬到了成都。这是我的视频日记。'],
      ['Hi! I\'m Xiao Lin. What\'s your name?', '嗨！我是小林。你叫什么名字？'],
      ['Hi! I\'m Peter. I\'m from London. It\'s my first day here.', '嗨！我是彼得。我来自伦敦。这是我在这里的第一天。'],
      ['Nice to meet you! You\'re a good player.', '很高兴认识你！你踢得真好。'],
      ['Thanks. You too.', '谢谢。你也是。'],
      ['Would you like some vegetables?', '你想吃些蔬菜吗？'],
      ['Yes, please.', '好的，谢谢。'],
      ['Thanks, Xiao Lin.', '谢谢你，小林。'],
      ['Bianlian is great!', '变脸真棒！'],
      ['There\'s a baby panda.', '有一只熊猫宝宝。'],
      ['Oh yes! Do you like pandas?', '哦，是的！你喜欢熊猫吗？'],
      ['Yes, I do. They\'re so cute!', '是的，我喜欢。它们太可爱了！'],
      ['There are nice people and great places here. I love Chengdu! Bye for now!', '这里有友善的人，也有很棒的地方。我爱成都！再见！'],
    ],
  },
  {
    unitNumber: 4,
    sentences: [
      ['Look! A firefighter!', '看！一名消防员！'],
      ['Our neighbour is a firefighter. He often helps people.', '我们的邻居是一名消防员。他经常帮助别人。'],
      ['Yes, he\'s a very nice man.', '是的，他是一个非常好的人。'],
      ['Liu Jia\'s father is also very nice.', '刘佳的爸爸也很好。'],
      ['Why?', '为什么？'],
      ['He\'s a school bus driver. He takes us to school every day.', '他是校车司机。他每天送我们去学校。'],
      ['That\'s an important job too!', '那也是一份重要的工作！'],
      ['He\'s a cleaner. He cleans the community.', '他是一名清洁工。他打扫社区。'],
      ['She\'s a nurse. She helps people.', '她是一名护士。她帮助人们。'],
      ['Look! The students are busy now!', '看！学生们现在很忙！'],
      ['Chen Jie is making the bed.', '陈杰正在铺床。'],
      ['Here is Zhang Peng. He\'s singing old songs.', '这是张鹏。他正在唱老歌。'],
      ['Binbin and John are telling funny stories. Everyone is happy!', '彬彬和约翰正在讲有趣的故事。大家都很开心！'],
      ['What are the students doing for their community?', '学生们在为社区做什么？'],
      ['Look! The students are in an old people\'s home. Some are cleaning the room. Some ...', '看！学生们在养老院。一些人在打扫房间。一些人……'],
      ['We are community helpers.', '我们是社区帮手。'],
      ['We often help children and old people.', '我们经常帮助儿童和老人。'],
      ['In the kindergarten, John and Class One are singing songs together.', '在幼儿园，约翰和一班（的孩子们）一起唱歌。'],
      ['Zhang Peng is telling stories to Class Two.', '张鹏正在给二班讲故事。'],
      ['In the old people\'s home, Chen Jie is making the bed.', '在养老院，陈杰正在铺床。'],
      ['Amy is drawing a picture of Ms Xu.', '艾米正在给徐女士画一幅画。'],
      ['They are all happy.', '他们都很开心。'],
      ['We love the people in our community.', '我们爱我们社区里的人。'],
      ['Hello, boys and girls! Let\'s talk about safety in our community.', '同学们，你们好！我们来谈谈社区安全。'],
      ['There is a big lake in the park.', '公园里有一个大湖。'],
      ['My family often take a walk there.', '我的家人经常在那里散步。'],
      ['That\'s nice! But don\'t swim there. It\'s not safe.', '那很好！但不要在那里游泳。那里不安全。'],
      ['Yes, sir!', '好的，先生！'],
      ['What\'s wrong here?', '这里怎么了？'],
      ['The light is red! But they\'re crossing the road.', '红灯亮了！但他们正在过马路。'],
      ['Right! Don\'t cross at a red light!', '对！不要闯红灯过马路！'],
      ['Who can help her?', '谁能帮助她？'],
      ['We can!', '我们可以！'],
      ['Yes! You can all help old people.', '是的！你们都可以帮助老人。'],
      ['What do you see?', '你看到了什么？'],
      ['A big boy is helping a small boy.', '一个大男孩正在帮助一个小男孩。'],
      ['We should help each other.', '我们应该互相帮助。'],
      ['Right! Be nice to each other. Don\'t fight or hurt others.', '对！要友善对待彼此。不要打架，也不要伤害别人。'],
      ['Remember, stay safe and help others in our community!', '记住，注意安全，并帮助社区里的其他人！'],
    ],
  },
  {
    unitNumber: 5,
    sentences: [
      ['Hello! Mark speaking.', '你好！我是马克。'],
      ['Hi, Mark! This is John. What\'s the weather like in Sydney?', '嗨，马克！我是约翰。悉尼的天气怎么样？'],
      ['Well, it\'s sunny today.', '嗯，今天是晴天。'],
      ['Is it hot?', '热吗？'],
      ['No, it isn\'t. It\'s 21 degrees.', '不热。气温是 21 度。'],
      ['That\'s not bad. It\'s only two degrees in Beijing.', '那还不错。北京只有两度。'],
      ['Wow! It\'s cold!', '哇！真冷！'],
      ['What\'s the weather like in Beijing?', '北京的天气怎么样？'],
      ['It\'s cool and sunny.', '凉爽又晴朗。'],
      ['John, it\'s raining now.', '约翰，现在下雨了。'],
      ['Oh no! We can\'t play basketball in the park.', '哦不！我们不能在公园里打篮球了。'],
      ['It\'s OK. We can go to the library.', '没关系。我们可以去图书馆。'],
      ['But it\'s closed now.', '但是它现在关门了。'],
      ['Hmm. Let\'s go and see a film.', '嗯。我们去看电影吧。'],
      ['That\'s a good idea!', '好主意！'],
      ['It\'s cold and rainy.', '天气又冷又下雨。'],
      ['We can\'t play football. But we can make cards at home.', '我们不能踢足球了。但是我们可以在家做卡片。'],
      ['Hi, John!', '嗨，约翰！'],
      ['How are you?', '你好吗？'],
      ['I\'m in a big park in Sydney today.', '我今天在悉尼的一个大公园里。'],
      ['It\'s hot and sunny here.', '这里又热又晴朗。'],
      ['It\'s fun to go to the park with my new friends.', '和我的新朋友们一起去公园很有趣。'],
      ['We play basketball together.', '我们一起打篮球。'],
      ['Their children swim in the pool.', '他们的孩子在游泳池里游泳。'],
      ['How about you?', '你呢？'],
      ['Is it cold and windy in Beijing?', '北京又冷又刮风吗？'],
      ['Can you fly your kite?', '你能放风筝吗？'],
      ['Love, Dad', '爱你的爸爸'],
      ['What\'s the weather like in Sydney?', '悉尼的天气怎么样？'],
      ['What can John\'s father do there?', '约翰的爸爸在那里能做什么？'],
      ['Hi, Dad!', '嗨，爸爸！'],
      ['I\'m doing fine in Beijing.', '我在北京一切都好。'],
      ['Love, John', '爱你的约翰'],
      ['Mum, do the children like me?', '妈妈，孩子们喜欢我吗？'],
      ['Of course! Why?', '当然！为什么这么问？'],
      ['Look, it\'s sunny! They\'re playing football on the grass!', '看，阳光明媚！他们正在草地上踢足球！'],
      ['They look happy!', '他们看起来很开心！'],
      ['Look, it\'s windy! The boy is flying a kite and smiling.', '看，起风了！那个男孩正在放风筝，还笑着。'],
      ['Yes. He\'s having fun.', '是的。他玩得很开心。'],
      ['Look, it\'s snowy! They can play in the snow.', '看，下雪了！他们可以在雪地里玩。'],
      ['Yes, they\'re making a snowman and having a snowball fight.', '是的，他们正在堆雪人、打雪仗。'],
      ['Now it\'s rainy! That girl is not happy.', '现在下雨了！那个女孩不开心。'],
      ['They can play in the rain, dear!', '亲爱的，他们可以在雨中玩！'],
      ['It\'s rainy and cool. We can wear raincoats and boots. Let\'s go out and dance in the rain.', '又下雨又凉爽。我们可以穿雨衣和雨靴。我们出去在雨中跳舞吧。'],
      ['That sounds fun!', '听起来很有趣！'],
      ['They like me!', '他们喜欢我！'],
    ],
  },
  {
    unitNumber: 6,
    sentences: [
      ['Whose sweater is this, Mum?', '这是谁的毛衣，妈妈？'],
      ['It\'s your dad\'s. Put it there, please.', '是你爸爸的。请把它放在那里。'],
      ['Whose socks are these?', '这些是谁的袜子？'],
      ['They\'re mine.', '是我的。'],
      ['Can I wear this new shirt today?', '我今天可以穿这件新衬衫吗？'],
      ['Yes, but wear a coat too. It\'s cold and windy outside.', '可以，但也要穿一件外套。外面又冷又刮风。'],
      ['Whose sweater is it?', '这是谁的毛衣？'],
      ['It\'s Lu Wei\'s.', '是陆伟的。'],
      ['Whose shirts are these?', '这些是谁的衬衫？'],
      ['They\'re Xiao Fei\'s.', '是肖飞的。'],
      ['Sarah, which season do you like?', '萨拉，你喜欢哪个季节？'],
      ['Winter. It snows a lot. I can play in the snow and make a snowman. What about you?', '冬天。冬天下很多雪。我可以在雪地里玩，还能堆雪人。你呢？'],
      ['I like winter too. There are many festivals. My family and I often get together and have fun.', '我也喜欢冬天。冬天有很多节日。我和家人经常聚在一起，玩得很开心。'],
      ['Which season do you like?', '你喜欢哪个季节？'],
      ['Guess.', '猜猜看。'],
      ['You like winter.', '你喜欢冬天。'],
      ['You\'re right!', '你猜对了！'],
      ['Spring is green.', '春天是绿色的。'],
      ['It\'s full of life.', '它充满生机。'],
      ['I take many walks, and fly my kite.', '我经常散步，还放风筝。'],
      ['Summer is blue.', '夏天是蓝色的。'],
      ['I play games and sing songs, wear dresses and T-shirts.', '我玩游戏、唱歌，穿连衣裙和 T 恤。'],
      ['The days are so long.', '白天真长。'],
      ['Autumn is orange.', '秋天是橙色的。'],
      ['I like the falling leaves.', '我喜欢飘落的树叶。'],
      ['I wear sweaters and shirts, and enjoy mooncakes.', '我穿毛衣和衬衫，还品尝月饼。'],
      ['Winter is white.', '冬天是白色的。'],
      ['I make snowmen with friends, wear warm coats and gloves.', '我和朋友们堆雪人，穿暖和的外套，戴手套。'],
      ['Then spring comes again.', '然后春天又来了。'],
      ['Which season do you like? Why?', '你喜欢哪个季节？为什么？'],
      ['Welcome! Merry Christmas!', '欢迎！圣诞快乐！'],
      ['Thank you!', '谢谢！'],
      ['Where is your coat? It\'s very cold outside.', '你的外套在哪里？外面非常冷。'],
      ['I don\'t have a coat, but I have a warm sweater.', '我没有外套，但我有一件暖和的毛衣。'],
      ['What do you usually do on Christmas Day?', '圣诞节你通常做什么？'],
      ['I put on my shorts and T-shirt and go to the beach.', '我穿上短裤和 T 恤，去海滩。'],
      ['You can go to the beach on Christmas Day?', '圣诞节你可以去海滩？'],
      ['Yes, but it\'s cool at night. I need to wear a sweater.', '是的，但是晚上很凉。我需要穿毛衣。'],
      ['Brrr! It\'s cold and snowy. You need a warm hat.', '呼！又冷又下雪。你需要一顶暖和的帽子。'],
      ['Yes, I have one. Thank you.', '是的，我有一顶。谢谢你。'],
      ['OK. Let\'s go.', '好的。我们走吧。'],
      ['Oh look! It\'s a snowman.', '哦看！一个雪人。'],
      ['Yes, it looks like you.', '是的，它看起来像你。'],
      ['He looks cold. He needs a warm hat.', '他看起来很冷。他需要一顶暖和的帽子。'],
      ['Ha! Ha! Snowmen love cold weather.', '哈哈！雪人喜欢寒冷的天气。'],
    ],
  },
]

/** 组装批量导入数据并去重（同一单元内相同句子只保留一次） */
const allSentences = units.flatMap((unit) => {
  const seen = new Set()
  return unit.sentences
    .filter(([sentence]) => {
      if (seen.has(sentence))
        return false
      seen.add(sentence)
      return true
    })
    .map(([sentence, translation]) => ({
      unitNumber: unit.unitNumber,
      sentence,
      translation,
    }))
})

// ── 查询已有教材 ──────────────────────────────────────────────────
async function findTextbook() {
  const res = await fetch(`${BASE}/english/api/textbooks`)
  const json = await res.json()
  if (!res.ok) {
    throw new Error(`查询教材失败: ${json.error ?? res.status}`)
  }
  return json.data.find(tb => tb.publisher === textbook.publisher && tb.name === textbook.name)
}

// ── 创建教材 ──────────────────────────────────────────────────────
async function createTextbook() {
  const res = await fetch(`${BASE}/english/api/textbooks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(textbook),
  })
  const json = await res.json()
  if (!res.ok) {
    throw new Error(`创建教材失败: ${json.error ?? res.status}`)
  }
  return json.data
}

/**
 * 覆盖前检查：新句数必须不少于该单元现有句数
 *
 * 批量导入按 position 覆盖写入，若新列表更短，旧列表尾部的句子会残留下来。
 * 这里提前中止，避免出现新旧句子混杂的数据。
 */
async function checkCoverage(textbookId) {
  for (const unit of units) {
    const res = await fetch(`${BASE}/english/api/sentences?textbookId=${textbookId}&unitNumber=${unit.unitNumber}`)
    const json = await res.json()
    if (!res.ok) {
      throw new Error(`查询 Unit ${unit.unitNumber} 现有句子失败: ${json.error ?? res.status}`)
    }
    const existing = json.data.length
    const next = new Set(unit.sentences.map(([s]) => s)).size
    if (next < existing) {
      throw new Error(`Unit ${unit.unitNumber} 新句数 ${next} 少于现有 ${existing}，继续导入会残留旧句`)
    }
  }
}

// ── 批量导入课文句子 ──────────────────────────────────────────────
async function batchAddSentences(textbookId) {
  const res = await fetch(`${BASE}/english/api/batch/sentences`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ textbookId, sentences: allSentences }),
  })
  const json = await res.json()
  if (!res.ok) {
    throw new Error(`批量导入句子失败: ${json.error ?? res.status}`)
  }
  return json.data
}

// ── 主流程 ────────────────────────────────────────────────────────
async function main() {
  console.log(`目标服务：${BASE}`)
  console.log(`待导入：${allSentences.length} 句课文句子，分布于 ${units.length} 个单元\n`)

  // 1. 查询或创建教材
  console.log('查询教材…')
  let tb = await findTextbook()
  if (tb) {
    console.log(`  ✓ 教材已存在：id=${tb.id} ${tb.publisher}·${tb.stage}·${tb.name}\n`)
  }
  else {
    console.log('  教材不存在，创建中…')
    tb = await createTextbook()
    console.log(`  ✓ 教材已创建：id=${tb.id} ${tb.publisher}·${tb.stage}·${tb.name}\n`)
  }

  // 2. 覆盖校验
  console.log('校验现有句子数量…')
  await checkCoverage(tb.id)
  console.log('  ✓ 各单元新句数均不少于现有句数\n')

  // 3. 批量导入句子
  console.log('批量导入课文句子…')
  const result = await batchAddSentences(tb.id)
  console.log(`  ✓ 总计 ${result.total} 条：新建 ${result.created}，覆盖更新 ${result.skipped}\n`)

  // 4. 分单元汇总
  for (const u of units) {
    console.log(`  Unit ${u.unitNumber}: ${new Set(u.sentences.map(([s]) => s)).size} 句`)
  }
  console.log('\n完成。')
}

main().catch((err) => {
  console.error('\n✗ 执行失败:', err.message)
  process.exit(1)
})
