(function(root) {
  'use strict';
  const topics = [
    {name:'我的一天', en:'A small start', words:'wake|醒来|wake up;early|早的|an early start;breakfast|早餐|have breakfast;leave|离开|leave home;arrive|到达|arrive at work;busy|忙碌的|a busy day;rest|休息|take a rest;evening|傍晚|this evening;usually|通常|usually walk;before|在……之前|before dinner;after|在……之后|after lunch;together|一起|work together', person:'Mia', place:'a small town', action:'walk to the park', object:'a notebook', reason:'it helps me notice small changes', detail:'The trees look different in the morning light.', goal:'keep a short diary', prompt:'介绍你的一天，说明你什么时候学习，以及为什么选择这个时间。', question:'What does the writer want to keep?', answer:'A short diary.', distractors:['A busy shop.','A large garden.']},
    {name:'家与社区', en:'A place to belong', words:'home|家|at home;street|街道|a quiet street;near|附近|near my home;neighbor|邻居|a kind neighbor;quiet|安静的|a quiet place;window|窗户|open the window;room|房间|a small room;clean|清洁的|keep it clean;share|分享|share a meal;welcome|欢迎|welcome a friend;corner|角落|on the corner;visit|拜访|visit a neighbor', person:'Leo', place:'a quiet street', action:'visit my neighbor', object:'a small plant', reason:'it makes our home feel warm', detail:'There is a little shop on the corner of our street.', goal:'make a simple guide to my neighborhood', prompt:'给新邻居写一段欢迎介绍，说明附近两个地方及其用途。', question:'Where is the little shop?', answer:'On the corner of the street.', distractors:['Inside the station.','Beside a large lake.']},
    {name:'买菜与做饭', en:'Something good to share', words:'market|市场|at the market;fresh|新鲜的|fresh fruit;buy|购买|buy some bread;price|价格|a good price;choose|选择|choose a meal;cook|做饭|cook dinner;rice|米饭|a bowl of rice;vegetable|蔬菜|green vegetables;enough|足够的|enough food;taste|味道|a sweet taste;healthy|健康的|a healthy lunch;recipe|食谱|a simple recipe', person:'Ava', place:'a town near the river', action:'buy fresh food', object:'a shopping list', reason:'it saves time and reduces waste', detail:'The local market opens at seven every morning.', goal:'write down a simple recipe', prompt:'给朋友写一道简单食物的做法，使用 first、then 和 finally。', question:'When does the market open?', answer:'At seven in the morning.', distractors:['At ten at night.','At noon only.']},
    {name:'出行与问路', en:'Finding the way', words:'station|车站|at the station;ticket|票|buy a ticket;turn|转弯|turn left;straight|直地|go straight;across|穿过|across the road;minute|分钟|ten minutes;journey|旅程|a short journey;map|地图|read a map;late|迟的|arrive late;wait|等待|wait for a bus;follow|跟随|follow the signs;direction|方向|ask for directions', person:'Noah', place:'a city with many buses', action:'take a bus to the library', object:'a paper map', reason:'it helps me travel with confidence', detail:'The library is across the road from the station.', goal:'explain the route to a friend', prompt:'给第一次来访的朋友写路线说明，包括起点、两个转向和预计时间。', question:'Where is the library?', answer:'Across the road from the station.', distractors:['Above the market.','Inside the airport.']},
    {name:'学习与习惯', en:'A little practice', words:'learn|学习|learn a skill;practice|练习|daily practice;remember|记住|remember a phrase;forget|忘记|forget a word;repeat|重复|repeat a sentence;meaning|意思|the meaning of a word;example|例子|give an example;improve|提高|improve slowly;mistake|错误|make a mistake;review|复习|review a lesson;habit|习惯|build a habit;patient|耐心的|be patient', person:'Lily', place:'a busy city', action:'read a short story', object:'a vocabulary book', reason:'it helps me understand useful expressions', detail:'My friend and I review five sentences after lunch.', goal:'learn to write a clear email', prompt:'写出你的英语学习计划：目标、固定时间、两个做法和一个困难。', question:'What do the writer and a friend review?', answer:'Five sentences.', distractors:['Twenty films.','Three bus routes.']},
    {name:'工作与邮件', en:'A clear message', words:'office|办公室|in the office;meeting|会议|have a meeting;message|消息|send a message;reply|回复|reply to an email;please|请|please let me know;request|请求|a polite request;project|项目|a small project;finish|完成|finish a task;deadline|截止时间|meet a deadline;attach|附上|attach a file;available|有空的|available on Monday;confirm|确认|confirm the time', person:'Ben', place:'a town outside the city', action:'plan my work for the day', object:'a task list', reason:'it helps everyone understand the next step', detail:'Our team has a short meeting on Monday morning.', goal:'send a polite request by email', prompt:'写一封请求调整会议时间的邮件，包含原因、建议的新时间和礼貌结尾。', question:'When does the team have a meeting?', answer:'On Monday morning.', distractors:['Every Sunday night.','On Friday afternoon only.']},
    {name:'兴趣与周末', en:'Time for something new', words:'weekend|周末|at the weekend;enjoy|喜欢|enjoy reading;hobby|爱好|a new hobby;invite|邀请|invite a friend;join|参加|join a club;spend|花费|spend time;outside|在外面|play outside;photo|照片|take a photo;relax|放松|relax at home;plan|计划|make a plan;perhaps|也许|perhaps tomorrow;experience|经历|a new experience', person:'Emma', place:'a village near the hills', action:'take photos outside', object:'a small camera', reason:'it gives me a chance to relax', detail:'My friends meet at the park on Saturday afternoon.', goal:'invite a friend to join our next walk', prompt:'邀请朋友一起过周末，写清活动、时间、地点，并询问对方是否有空。', question:'When do the friends meet?', answer:'On Saturday afternoon.', distractors:['On Tuesday morning.','At midnight every day.']},
    {name:'健康与运动', en:'Small steps, better days', words:'walk|走路|take a walk;water|水|drink water;sleep|睡觉|sleep well;exercise|锻炼|gentle exercise;tired|疲劳的|feel tired;energy|精力|more energy;body|身体|move your body;break|休息|take a break;regular|规律的|regular exercise;enough|足够的|enough sleep;better|更好的|feel better;balance|平衡|find a balance', person:'Oliver', place:'a neighborhood near a park', action:'go for a short walk', object:'a bottle of water', reason:'it gives me more energy for the day', detail:'There is a safe walking path beside the river.', goal:'describe a healthy daily routine', prompt:'分享一个让你感觉更好的日常习惯，用两条理由和一个例子说明。', question:'Where is the walking path?', answer:'Beside the river.', distractors:['Under the office.','On the airport roof.']},
    {name:'旅行与住宿', en:'A short journey', words:'travel|旅行|travel by train;hotel|旅馆|book a hotel;book|预订|book a room;stay|停留|stay for two nights;return|返回|return home;information|信息|useful information;luggage|行李|carry luggage;check|检查|check the address;arrange|安排|arrange a visit;comfortable|舒适的|a comfortable room;include|包括|include breakfast;reservation|预订|confirm a reservation', person:'Sophie', place:'a small coastal town', action:'plan a short trip', object:'a travel notebook', reason:'it helps me prepare without feeling worried', detail:'The guest house is a ten-minute walk from the beach.', goal:'write an email to ask about a room', prompt:'给旅馆写一封询问信，说明日期、人数，并询问价格和早餐。', question:'How far is the guest house from the beach?', answer:'A ten-minute walk.', distractors:['A three-hour flight.','A full day by train.']},
    {name:'回顾与成长', en:'Look how far you have come', words:'progress|进步|make progress;goal|目标|reach a goal;challenge|挑战|a small challenge;confident|自信的|feel confident;compare|比较|compare two drafts;notice|注意到|notice a change;explain|解释|explain an idea;reason|理由|give a reason;continue|继续|continue learning;success|成功|a small success;support|支持|support a friend;achieve|实现|achieve a goal', person:'Jack', place:'a town surrounded by trees', action:'review my learning notes', object:'my first diary', reason:'it shows me how much I have learned', detail:'My first page has only five short sentences.', goal:'write a letter to my future self', prompt:'给未来的自己写一封信，回顾进步、说明困难，并提出下一阶段的计划。', question:'How many sentences are on the first page?', answer:'Five short sentences.', distractors:['A hundred long sentences.','No sentences at all.']}
  ];
  const examples = [
    ['I wake up at seven.','We made an early start.','I have breakfast at home.','She will leave home soon.','We arrive at work at nine.','It is a busy day.','Please take a rest.','I will read this evening.','I usually walk to school.','Wash your hands before dinner.','We talk after lunch.','We work together every day.'],
    ['I feel happy at home.','We live on a quiet street.','There is a park near my home.','My neighbor is kind.','I need a quiet place to read.','Please open the window.','This is a small room.','We keep it clean.','We share a meal on Sunday.','We welcome a friend into our home.','The shop is on the corner.','I want to visit a neighbor.'],
    ['I buy fruit at the market.','We eat fresh fruit every day.','I need to buy some bread.','That is a good price.','Let us choose a meal.','I cook dinner with my brother.','He wants a bowl of rice.','I like green vegetables.','We have enough food for everyone.','This apple has a sweet taste.','She packs a healthy lunch.','This is a simple recipe.'],
    ['I will meet you at the station.','You can buy a ticket here.','Turn left at the next street.','Go straight for two minutes.','The bank is across the road.','The walk takes ten minutes.','It was a short journey.','Can you read a map?','Please do not arrive late.','We wait for a bus near the park.','Follow the signs to the exit.','You can ask for directions.'],
    ['I want to learn a skill.','Daily practice helps me improve.','I try to remember a phrase each day.','It is easy to forget a word.','Please repeat a sentence after me.','I checked the meaning of a word.','Can you give an example?','My reading skills improve slowly.','It is fine to make a mistake.','I review a lesson after dinner.','We can build a habit together.','Be patient with yourself.'],
    ['I work in the office.','We have a meeting at ten.','Please send a message to Ben.','I need to reply to an email.','Please let me know the time.','This is a polite request.','We are working on a small project.','I will finish a task before lunch.','We worked hard to meet a deadline.','Please attach a file to your email.','I am available on Monday.','Can you confirm the time?'],
    ['We visit friends at the weekend.','I enjoy reading short stories.','Photography is a new hobby for me.','I will invite a friend to dinner.','She wants to join a club.','We spend time outside.','The children play outside after school.','May I take a photo?','I like to relax at home.','Let us make a plan for Saturday.','Perhaps tomorrow will be sunny.','It was a new experience for us.'],
    ['Let us take a walk after lunch.','Remember to drink water.','I sleep well after a quiet evening.','Gentle exercise can help me relax.','I feel tired after work.','I have more energy in the morning.','Stand up and move your body.','It is time to take a break.','I enjoy regular exercise.','We all need enough sleep.','I feel better today.','I try to find a balance between work and rest.'],
    ['We travel by train in summer.','I need to book a hotel.','Can I book a room for two nights?','We will stay for two nights.','I return home on Sunday.','Thank you for the useful information.','I do not want to carry luggage far.','Please check the address before you leave.','We will arrange a visit next week.','This is a comfortable room.','Does the price include breakfast?','Please confirm a reservation for two people.'],
    ['We make progress through practice.','I hope to reach a goal this month.','Try a small challenge every day.','I feel confident about this task.','I compare two drafts to find changes.','You may notice a change after a week.','Can you explain an idea in simple words?','Please give a reason for your choice.','I want to continue learning.','Finishing my first email was a small success.','We can support a friend who is learning.','It takes time to achieve a goal.']
  ];
  const grammar = [
    [
      ['主语 + be + 表语','I am ready.','用 I / my friend / we 描述身份或状态。','I am ready. We are ready.'],
      ['主语 + 不及物动词','The bus arrives.','用 arrive、work、sleep 写完整句子。','The bus arrives. My friend works.'],
      ['主语 + 动词 + 宾语','I read a book.','替换主语、动词和宾语。','I read a book. She reads a story.'],
      ['主语 + 动词 + 双宾语','She gives me a book.','用 give / send / show 说明谁给谁什么。','She gives me a book. He sends me a message.'],
      ['主语 + 动词 + 宾语 + 宾补','We keep the room clean.','用 keep / make 描述对象及其状态。','We keep the room clean. The news makes me happy.'],
      ['一般现在时','She reads every day.','注意第三人称单数动词的 -s。','I work at home. She works at school.'],
      ['一般过去时','I visited the park yesterday.','写昨天做过的事，注意动词过去式。','I walked home. We had lunch together.'],
      ['一般将来时','I will practice tomorrow.','用 will 或 be going to 说明计划。','I will write tonight. I am going to read.'],
      ['否定句与疑问句','Do you read every day?','用 do / does / did 提问和否定。','She does not drive. Did you walk home?'],
      ['时间、地点与拼读复习','I study at home after dinner.','补充时间地点；朗读 cat / cake，bit / bike，注意元音变化。','We meet at school on Monday.']
    ],
    [
      ['现在完成时','I have finished my work.','用 have / has + 过去分词表达与现在相关的经历或结果。','She has read this book. I have learned a lot.'],
      ['情态动词','You can ask for help.','can / should / must 后用动词原形。','We should review. You can try again.'],
      ['被动语态','The room is cleaned every day.','用 be + 过去分词，突出动作的承受者。','The email was sent yesterday.'],
      ['because 与 so','I walk because it helps me relax.','说明原因或结果，避免 because 和 so 重复连接同一关系。','It was late, so we went home.'],
      ['基础宾语从句','I think that practice is useful.','用 I think / know / hope 引出一个完整的句子。','I hope that you can join us.'],
      ['时间从句','I read when I have time.','用 when / before / after 连接事情。','I will call you when I arrive.'],
      ['比较级','This route is shorter than that one.','比较两个习惯、地点或做法。','Reading is easier than before.'],
      ['连接词组织段落','First, I make a plan. Then, I start.','用 first / also / for example / finally 连接观点。','I also review my notes. For example, I read them aloud.'],
      ['there be 与数量','There are two shops near my home.','留意可数、不可数名词与 is / are。','There is some water. There are three cups.'],
      ['观点 + 理由 + 例子','I enjoy reading because I learn new things.','按主题句、理由、例子、另一理由、总结组织段落。','For example, I learned how to cook a new meal.']
    ],
    [
      ['邮件开头与请求','I am writing to ask about the room.','先说明目的，再给必要细节。','Could you please confirm the price?'],
      ['描述经历与反思','I used to stop often, but now I read more smoothly.','用过去与现在对比具体变化。','At first, I felt worried. Now I feel more confident.'],
      ['说明步骤','Before you start, check the list.','用顺序词，确保每一步清楚可执行。','Next, add some water. Finally, check the result.'],
      ['礼貌建议','It might be helpful to practice together.','根据场合使用 could / might / would。','Would you like to join us?'],
      ['基础定语从句','I keep a notebook that helps me review.','用 that / who 描述事物或人物。','A friend who lives nearby helps me practice.'],
      ['条件句','If I have time, I will review my notes.','真实将来条件：if 从句现在时，主句 will。','If it rains, we will stay at home.'],
      ['让步与转折','Although it was difficult, I kept trying.','用 although / however 对比两种情况。','The text was short. However, it had useful phrases.'],
      ['段落衔接','Another reason is that it saves time.','每段围绕一个主题，例子支持观点。','As a result, I can finish the task more easily.'],
      ['修改与精简','Please let me know if you are available.','删去重复内容，检查时态、冠词与主谓一致。','I look forward to your reply.'],
      ['独立输出与下一步','Over the past weeks, I have built a useful habit.','用具体例子说明进步，提出下一阶段目标。','My next goal is to read a longer story on my own.']
    ]
  ];
  const phases = [
    {name:'打好地基', range:'DAY 01—30', goal:'Starter · 短文与五种句型', words:'1000 词目标', length:'50–100 词', writing:'5 句仿写 / 每周 50 词', intro:'先写对，再写长。识别常见拼读，建立基础时态与句子结构。'},
    {name:'连接句与段', range:'DAY 31—60', goal:'Stage 1 · 理由与例子', words:'1500 词目标', length:'150–250 词', writing:'5–8 句 / 每周 80 词', intro:'从单句走向段落，用连接词表达观点、理由与例子。'},
    {name:'自如地输出', range:'DAY 61—90', goal:'Stage 2 · 邮件与短文', words:'2000 词目标', length:'200–300 词', writing:'100–150 词 / 每周 2 篇', intro:'读完能复述，写完会修改。把语言放进真实生活场景。'}
  ];
  function reading(topic, phase) {
    const base = `My name is ${topic.person}. I live in ${topic.place}. I like to ${topic.action}. I often carry ${topic.object}. I use it because ${topic.reason}. ${topic.detail} I do not need to do everything quickly. I try one small thing at a time. Today, I want to ${topic.goal}. I feel happy when I finish a useful task. What small thing would you like to try today?`;
    const middle = ` Last week, I talked about this plan with a friend. At first, I did not know where to begin. My friend suggested that I choose one clear goal and spend a few minutes on it every day. We made a short list together. First, I wrote down the things I already knew. Then, I added two questions that I wanted to answer. This made the task feel smaller and easier. For example, I could ask someone for useful information instead of trying to find everything alone. I have learned that asking a clear question can save a lot of time. I also keep a note of the mistakes I make so that I can review them later.`;
    const ending = ` However, a good plan is only the beginning. When I feel tired, I take a short break and return to the most important step. If something does not work, I change the method rather than give up the goal. Yesterday, I looked at an old note and noticed a small improvement. The result was not perfect, but it was clear enough to share with another person. That experience reminded me that progress can be quiet. Next week, I will try to explain what I have learned in my own words and ask a friend for feedback. I hope we can encourage each other to continue.`;
    // Three versions of each original story match the three stages.
    return phase === 0 ? base : phase === 1 ? base + middle : base + middle.slice(0, middle.indexOf(' For example,')) + ending;
  }
  const tasks60 = [{id:'vocab',name:'词汇与搭配',minutes:10,icon:'Aa'},{id:'grammar',name:'句型与语法',minutes:10,icon:'↳'},{id:'reading',name:'三遍精读',minutes:15,icon:'▤'},{id:'listening',name:'听读同步',minutes:10,icon:'◖'},{id:'writing',name:'仿写与输出',minutes:10,icon:'✎'},{id:'review',name:'今日复盘',minutes:5,icon:'✓'}];
  const tasks30 = [{...tasks60[0],minutes:8},{...tasks60[2],minutes:10},{...tasks60[3],minutes:7},{...tasks60[4],minutes:5}];
  const countWords = text => (text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || []).length;
  const sentences = text => text.match(/[^.!?]+[.!?]+(?:["']|$)?|[^.!?]+$/g)?.map(s=>s.trim()).filter(Boolean) || [];
  const normalize = text => text.toLowerCase().replace(/[^a-z0-9\s]/g,'').replace(/\s+/g,' ').trim();
  function lesson(day) {
    day = Math.max(1, Math.min(90, Math.floor(Number(day) || 1)));
    const phase = Math.floor((day-1)/30), unit = Math.floor(((day-1)%30)/3), cycle = (day-1)%3;
    const topic = topics[unit], text = reading(topic, phase);
    return {day,phase,unit,cycle,topic,text,grammar:grammar[phase][unit],wordCount:countWords(text),week:Math.ceil(day/7), weekly:day%7===0 || day===90,
      writingTarget:day%7===0 || day===90 ? [50,80,100][phase] : [25,50,100][phase],
      vocabulary:topic.words.split(';').map((word,index)=>{const [en,zh,collocation]=word.split('|');return {id:`${unit}-${index}`,en,zh,collocation,example:examples[unit][index]};})};
  }
  function completed(state, day) {
    const record = state.days?.[day]; return !!record && (record.mode===30 ? tasks30 : tasks60).every(t=>record.tasks?.[t.id]);
  }
  function emptyState() { return {version:1,day:1,mode:60,days:{},vocab:{},notes:[]}; }
  function validateState(raw) {
    if (!raw || raw.version!==1 || typeof raw.days!=='object' || !raw.days || Array.isArray(raw.days)) throw Error('备份格式不正确');
    const next=emptyState(); next.day=Math.max(1,Math.min(90,Math.floor(Number(raw.day)||1))); next.mode=raw.mode===30?30:60;
    for(let day=1;day<=90;day++) {
      const r=raw.days[day]; if(!r || typeof r!=='object')continue;
      const record={mode:r.mode===30?30:60,tasks:{},passes:{},checks:{}};
      tasks60.forEach(t=>record.tasks[t.id]=r.tasks?.[t.id]===true);
      ['draft','reflection','errorNote','retell','grammarDraft'].forEach(k=>record[k]=typeof r[k]==='string'?r[k].slice(0,30000):'');
      ['vocabRate','listenRate','repeatErrors'].forEach(k=>record[k]=typeof r[k]==='string'?r[k].slice(0,1000):'');
      ['gist','structure','retell'].forEach(k=>record.passes[k]=r.passes?.[k]===true);
      ['agreement','tense','plural','articles','links'].forEach(k=>record.checks[k]=r.checks?.[k]===true);
      if(Number.isInteger(r.quiz) && r.quiz>=0 && r.quiz<=2)record.quiz=r.quiz;
      next.days[day]=record;
    }
    for(const key of Object.keys(raw.vocab||{}).slice(0,500)) {
      const r=raw.vocab[key]; if(!/^\d+-\d+$/.test(key)||!r||typeof r!=='object')continue;
      next.vocab[key]={level:Math.max(0,Math.min(5,Math.floor(Number(r.level)||0))),due:Math.max(1,Math.min(120,Math.floor(Number(r.due)||1))),lastDay:Math.max(0,Math.min(90,Math.floor(Number(r.lastDay)||0)))};
    }
    next.notes=(Array.isArray(raw.notes)?raw.notes:[]).slice(0,200).filter(x=>x&&typeof x.en==='string'&&typeof x.zh==='string').map(x=>({en:x.en.slice(0,100),zh:x.zh.slice(0,300)}));
    return next;
  }
  const api={topics,phases,tasks60,tasks30,lesson,countWords,sentences,normalize,completed,emptyState,validateState};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EnglishCourse=api;
})(typeof globalThis!=='undefined'?globalThis:this);
