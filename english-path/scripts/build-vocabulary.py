#!/usr/bin/env python3
"""Build the checked-in Leaf 2000-word edition from pinned open datasets.

Inputs are downloaded explicitly into an external cache; no download is needed
for normal tests, deployment, or website use. See VOCABULARY-SOURCES.md.
"""
import argparse
import collections
import csv
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ECDICT_REV = '39cfb9672c0906b63569e0453c2e6abfb9ab182a'
CORPUS_REV = '18a1eb450e8411c2eb0157d5011315ad83d286a0'
EXCLUDED_CONTEXT = re.compile(r'\b(?:kill\w*|murder\w*|suicid\w*|rap(?:e|ed|ist)|sex\w*|fuck\w*|shit|bitch|naked|porn\w*|slav\w*|stupid|idiot|dumb|ugly|bomb\w*|shoot|shot|gun|dead|die|died|hate|Hitler|Nazi|Jesus|Christ|God|Bible|hell|heaven|alcohol|drunk|beer|wine|whiskey|cigarette|smok\w*)\b', re.I)
OVERRIDES = {
 'the':'art. 定冠词，指已知或特定的人或物', 'a':'art. 一个；某个（用于辅音音素前）',
 'an':'art. 一个；某个（用于元音音素前）', 'i':'pron. 我', 'be':'v. 是；在；成为（am/is/are/was/were 的原形）',
 'of':'prep. ……的；属于', 'to':'prep. 到；向；（不定式标记）', 'for':'prep. 为了；给；持续',
 'that':'pron./det. 那；那个；conj. 引导从句', 'it':'pron. 它；指天气、时间或情况',
 'will':'aux. 将；会；n. 意愿', 'would':'aux. 将会；愿意；用于礼貌请求', 'can':'aux. 能；可以；n. 罐',
 'could':'aux. 能；可以（can 的过去式或礼貌形式）', 'may':'aux. 可以；可能',
 'might':'aux. 可能；也许', 'should':'aux. 应该；应当', 'must':'aux. 必须；一定',
 'her':'pron./det. 她（宾格）；她的', 'his':'pron./det. 他的', 'its':'det. 它的',
 'their':'det. 他们的；她们的；它们的', 'there':'adv. 那里；（there be）有',
 'which':'pron./det. 哪个；哪些；引导定语从句', 'what':'pron./det. 什么；多么',
 'as':'prep./conj./adv. 作为；当……时；像……一样', 'so':'adv./conj. 如此；因此',
 'have':'v. 有；吃；经历；aux. 构成完成时', 'do':'v. 做；aux. 构成疑问和否定',
 'one':'num./pron. 一；一个；某人或某物', 'only':'adv./adj. 仅仅；唯一的',
 'well':'adv. 好地；adj. 健康的；n. 井', 'not':'adv. 不；没有',
 'than':'conj./prep. 比', 'this':'pron./det. 这；这个', 'these':'pron./det. 这些',
 'those':'pron./det. 那些', 'with':'prep. 和；带有；用', 'by':'prep. 在旁边；通过；被',
 'at':'prep. 在（地点或时刻）', 'on':'prep./adv. 在……上；关于；开着',
 'in':'prep./adv. 在……内；在（某段时间）', 'but':'conj./prep. 但是；除了',
 'or':'conj. 或者；否则', 'and':'conj. 和；并且', 'if':'conj. 如果；是否'
}

def forms(row):
    values = [row['word'].lower()]
    for item in row['exchange'].split('/'):
        if ':' not in item: continue
        key, value = item.split(':', 1)
        if key in ('p', 'd', 'i', '3', 's'): values += value.split(',')
    return list(dict.fromkeys(values))


def translation(row):
    if row['word'].lower() in OVERRIDES: return OVERRIDES[row['word'].lower()]
    text = row['translation'].replace('\\r', '').replace('\\n', '\n')
    senses = [line.strip() for line in text.splitlines() if line.strip() and not line.startswith('[')]
    return '；'.join(senses[:3])[:260] or text[:260]


def build(cache):
    legacy = json.loads((ROOT/'data/legacy-vocabulary.json').read_text())
    legacy_by_word = {w['en'].lower(): w for w in legacy}
    forced = set(legacy_by_word) | set(OVERRIDES)
    rows = {r['word'].lower(): r for r in csv.DictReader((cache/'ecdict.csv').open())
            if re.fullmatch(r'[a-z]+|I', r['word']) and r['translation']}
    index = collections.defaultdict(list)
    for line in (cache/'cmn-full.txt').read_text().splitlines():
        parts = line.split('\t')
        if len(parts) != 3: continue
        en, zh, credit = parts
        tokens = re.findall(r"[A-Za-z]+(?:'[a-z]+)?", en)
        if not 5 <= len(tokens) <= 15 or EXCLUDED_CONTEXT.search(en) or not en.endswith(('.', '?', '!')): continue
        if not re.search('[\u4e00-\u9fff]', zh) or not re.search(r'#\d+ \(.+?\).*#\d+ \(', credit): continue
        item = {'en': en, 'zh': zh, 'credit': credit, 'tokens': tokens}
        for word in set(t.lower() for t in tokens): index[word].append(item)

    def options(row): return [(f, s) for f in forms(row) for s in index[f]]
    def frequency(row): return 9 if row['word'] == 'I' else int(row['bnc'] or 0) or 999999
    eligible = [r for word, r in rows.items() if (int(r['collins'] or 0)>0 or r['oxford']=='1' or word in forced)
                and options(r) and ('0:' not in r['exchange'] or word in forced)]
    chosen = {r['word'].lower(): r for r in sorted(eligible, key=frequency)[:2000]}
    for word in forced: chosen[word] = rows[word]
    ordered = sorted(chosen.values(), key=frequency)
    while len(ordered)>2000:
        for i in range(len(ordered)-1, -1, -1):
            if ordered[i]['word'].lower() not in forced:
                ordered.pop(i); break
    selected = {r['word'].lower() for r in ordered}
    examples = {}; used = collections.Counter()
    # Assign constrained words first so common function words can use another sentence.
    for row in sorted(ordered, key=lambda r:len(options(r))):
        word = row['word'].lower()
        if word in legacy_by_word:
            old = legacy_by_word[word]
            en = old['example']
            form = next((f for f in forms(row) if re.search(r'\b'+re.escape(f)+r'\b', en, re.I)), None)
            if form:
                examples[word] = {'example':en,'exampleZh':old['exampleZh'],'credit':'Leaf 原创例句','sentenceUrl':'','exampleLicense':'Leaf original','exampleForm':form,'collocation':old['collocation']}
                continue
        choices = options(row)
        if not choices: raise ValueError(f'Missing example: {word}')
        def score(choice):
            form, sentence = choice
            uncommon = sum(t.lower() not in selected for t in sentence['tokens'])
            return (used[sentence['en']]*100 + uncommon*3 + abs(len(sentence['tokens'])-8)
                    + (form!=word)*2 + bool(re.search(r'\b(?:Tom|Mary|Boston|French|Japan)\b', sentence['en']))*2,
                    sentence['en'])
        form, sentence = min(choices, key=score); used[sentence['en']] += 1
        tokens=sentence['tokens']; match=next(i for i,t in enumerate(tokens) if t.lower()==form)
        fragment=' '.join(tokens[max(0,match-1):min(len(tokens),match+2)])
        sentence_id = re.search(r'#(\d+)', sentence['credit']).group(1)
        examples[word] = {'example':sentence['en'],'exampleZh':sentence['zh'],'credit':sentence['credit'],
                          'sentenceUrl':f'https://tatoeba.org/en/sentences/show/{sentence_id}',
                          'exampleLicense':'CC BY 2.0 FR','exampleForm':form,'collocation':fragment}
    result=[]
    for i,row in enumerate(ordered):
        key=row['word'].lower(); old=legacy_by_word.get(key)
        result.append({'id':'w-'+key,'en':'I' if key=='i' else key,'zh':OVERRIDES.get(key) or (old['zh'] if old else translation(row)),
                       'phonetic':row['phonetic'],'rank':i+1,'stage':1 if i<1000 else 2 if i<1500 else 3,
                       'forms':forms(row),'legacyIds':[w['id'] for w in legacy if w['en'].lower()==key],**examples[key]})
    assert len(result)==len({w['en'].lower() for w in result})==2000
    body = json.dumps(result,ensure_ascii=False,separators=(',',':'))
    (ROOT/'vocabulary.js').write_text('// Leaf 2000 edition. Sources and licenses: VOCABULARY-SOURCES.md\n'
        '(function(root){const words='+body+';if(typeof module!=="undefined"&&module.exports)module.exports=words;else root.LeafVocabulary=words;})(typeof globalThis!=="undefined"?globalThis:this);\n')
    report={'count':len(result),'uniqueHeadwords':len(selected),'examples':len({w['example'] for w in result}),
            'maximumExampleReuse':max(used.values()),'ecdictRevision':ECDICT_REV,'corpusRevision':CORPUS_REV,
            'inputSha256':{name:hashlib.sha256((cache/name).read_bytes()).hexdigest() for name in ['ecdict.csv','cmn-full.txt']}}
    (ROOT/'data/vocabulary-build.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--cache',type=Path,required=True);build(parser.parse_args().cache)
