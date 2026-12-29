/* Shared by the webpage and the curriculum checks. */
(function (root) {
  const themes = [
    { id: 'home', icon: '⌂', name: '指法启航', caption: '从基准键到全键盘，建立肌肉记忆', color: '#6c9161', lessons: [
      ['双手就位', '食指先找到 F / J，练习基准键。', 'ff jj fj jf dd kk dk kd', 28, 60, 85],
      ['基准键行', '逐步加入无名指与小指。', 'asdf jkl; as df jk l; fd sa ;l kj', 42, 65, 88],
      ['向上探索', '从基准键出发，练习上排字母。', 'qwer tyui op qw er ty ui op', 60, 70, 90],
      ['向下延伸', '稳定手腕，练习下排与跨行移动。', 'zxcv bnm az sx dc fv gb hn jm', 80, 75, 92],
      ['全键盘巡航', '混合三行字母，保持稳定节奏。', 'quick brown fox jumps over lazy dog pack my box', 110, 80, 94]
    ]},
    { id: 'words', icon: 'Aa', name: '单词漫游', caption: '从短词到长词，练出自然输入节奏', color: '#6b8eac', lessons: [
      ['三字母热身', '熟悉短词和空格的节奏。', 'cat dog sun map pen sky red sea', 35, 60, 85],
      ['日常词汇', '练习常见四至五字母词。', 'home light green water dream music plant', 55, 65, 88],
      ['双手协奏', '在左右手交替中保持流畅。', 'little people garden window morning simple', 80, 70, 90],
      ['长词挑战', '将长词拆成熟悉的字母组合。', 'keyboard beautiful adventure wonderful together practice', 110, 80, 92],
      ['词汇心流', '连续输入混合词汇，减少停顿。', 'focus rhythm discover create opportunity imagination extraordinary', 145, 90, 95]
    ]},
    { id: 'numbers', icon: '01', name: '数字实验室', caption: '数字键、日期与金额的精准训练', color: '#b48c57', lessons: [
      ['数字定位', '先练数字键，再追求速度。', '11 22 33 44 55 12 23 34 45', 30, 60, 85],
      ['完整数列', '加入右手数字键和零。', '123 456 789 0 102 938 475 610', 50, 65, 88],
      ['日期记录', '在数字间穿插分隔符。', '2026-12-29 08:30 2027-01-01 19:45', 70, 75, 90],
      ['金额核对', '小数点、百分比与金额混合练习。', '$128.50 99.9% $2048.00 3.14 0.05', 95, 85, 93],
      ['数据速录', '挑战长度更大的结构化数字。', 'ID:90218 138-2048-7650 2026/12/29 $1,280.50 87.65%', 125, 95, 95]
    ]},
    { id: 'code', icon: '</>', name: '符号工坊', caption: '从成对括号到真实代码片段', color: '#9981b1', lessons: [
      ['括号配对', '注意左右括号，熟悉 Shift 组合。', '() [] {} <> () [] {} <>', 30, 65, 85],
      ['运算节拍', '练习符号切换与组合。', 'a+b x-y a*b x/y x=1 a==b x!=0', 50, 70, 88],
      ['变量命名', '加入大小写、下划线和标点。', 'const userId = 42; let is_ready = true;', 75, 80, 90],
      ['函数拼装', '保持成对符号输入准确。', 'function add(a, b) { return a + b; } add(3, 5);', 105, 95, 92],
      ['代码心流', '综合练习对象、箭头函数与运算符。', 'const items = [1, 2, 3]; items.map((x) => ({ value: x * 2 }));', 140, 110, 95]
    ]},
    { id: 'sentences', icon: '“ ”', name: '篇章远行', caption: '从短句到段落，让表达一气呵成', color: '#bb8274', lessons: [
      ['第一句话', '把单词连起来，稳定空格节奏。', 'we learn a little every day', 40, 65, 85],
      ['句子的呼吸', '加入大小写和句号。', 'Take your time. Find your rhythm. Keep going.', 65, 75, 88],
      ['标点转弯', '练习逗号、问号和感叹号。', 'Ready to begin? Breathe, focus, and try again!', 90, 85, 90],
      ['连续表达', '在更长的句子里保持准确。', 'Every small step brings you closer to your goal. Practice with patience, and enjoy the journey.', 125, 100, 93],
      ['流畅篇章', '完整段落综合考验你的稳定性。', 'A quiet morning is a fresh start. Open the window, take a deep breath, and let your ideas flow. Progress comes from the small things we choose to do each day.', 170, 115, 95]
    ]}
  ].map(theme => ({ ...theme, lessons: theme.lessons.map(([name, tip, pool, length, seconds, accuracy], index) => ({ name, tip, pool, length, seconds, accuracy, index })) }));
  function buildText(lesson, random = Math.random) {
    const parts = lesson.pool.split(' '); let text = '';
    // Keep sentence/code context at higher levels; randomize basic drills.
    if (lesson.index >= 2) { while (text.length < lesson.length) text += (text ? ' ' : '') + lesson.pool; }
    else { while (text.length < lesson.length) text += (text ? ' ' : '') + parts[Math.floor(random() * parts.length)]; }
    return text.slice(0, lesson.length).trimEnd();
  }
  function grade(lesson, typed, target, attempts, errors, elapsed) {
    const accuracy = attempts ? (attempts - errors) / attempts * 100 : 100;
    const complete = typed === target;
    const passed = complete && elapsed <= lesson.seconds && accuracy >= lesson.accuracy;
    return { passed, accuracy, stars: passed ? (accuracy >= 99 && elapsed <= lesson.seconds * .7 ? 3 : accuracy >= lesson.accuracy + 2 ? 2 : 1) : 0 };
  }
  const api = { themes, buildText, grade };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KeyflowCurriculum = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
