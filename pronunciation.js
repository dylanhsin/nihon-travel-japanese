const kanaToHangul = {
  あ:'아',い:'이',う:'우',え:'에',お:'오',
  か:'카',き:'키',く:'쿠',け:'케',こ:'코',
  が:'가',ぎ:'기',ぐ:'구',げ:'게',ご:'고',
  さ:'사',し:'시',す:'스',せ:'세',そ:'소',
  ざ:'자',じ:'지',ず:'즈',ぜ:'제',ぞ:'조',
  た:'타',ち:'치',つ:'쓰',て:'테',と:'토',
  だ:'다',ぢ:'지',づ:'즈',で:'데',ど:'도',
  な:'나',に:'니',ぬ:'누',ね:'네',の:'노',
  は:'하',ひ:'히',ふ:'후',へ:'헤',ほ:'호',
  ば:'바',び:'비',ぶ:'부',べ:'베',ぼ:'보',
  ぱ:'파',ぴ:'피',ぷ:'푸',ぺ:'페',ぽ:'포',
  ま:'마',み:'미',む:'무',め:'메',も:'모',
  や:'야',ゆ:'유',よ:'요',
  ら:'라',り:'리',る:'루',れ:'레',ろ:'로',
  わ:'와',を:'오',ゐ:'위',ゑ:'에',ゔ:'부',
  ぁ:'아',ぃ:'이',ぅ:'우',ぇ:'에',ぉ:'오'
};

const contracted = {
  きゃ:'캬',きゅ:'큐',きょ:'쿄',ぎゃ:'갸',ぎゅ:'규',ぎょ:'교',
  しゃ:'샤',しゅ:'슈',しょ:'쇼',しぇ:'셰',じゃ:'자',じゅ:'주',じょ:'조',じぇ:'제',
  ちゃ:'차',ちゅ:'추',ちょ:'초',ちぇ:'체',ぢゃ:'자',ぢゅ:'주',ぢょ:'조',
  にゃ:'냐',にゅ:'뉴',にょ:'뇨',ひゃ:'햐',ひゅ:'휴',ひょ:'효',
  びゃ:'뱌',びゅ:'뷰',びょ:'뵤',ぴゃ:'퍄',ぴゅ:'퓨',ぴょ:'표',
  みゃ:'먀',みゅ:'뮤',みょ:'묘',りゃ:'랴',りゅ:'류',りょ:'료',
  ふぁ:'파',ふぃ:'피',ふぇ:'페',ふぉ:'포',てぃ:'티',でぃ:'디',
  うぃ:'위',うぇ:'웨',うぉ:'워',くぁ:'콰',くぃ:'퀴',くぇ:'퀘',くぉ:'쿼',ぐぁ:'과'
};

const vowelIndex = {'아':0,'애':1,'야':2,'얘':3,'어':4,'에':5,'여':6,'예':7,'오':8,'와':9,'왜':10,'외':11,'요':12,'우':13,'워':14,'웨':15,'위':16,'유':17,'으':18,'의':19,'이':20};
const vowelSyllables = ['아','애','야','얘','어','에','여','예','오','와','왜','외','요','우','워','웨','위','유','으','의','이'];

function asHiragana(input) {
  return Array.from(String(input), ch => {
    const code = ch.codePointAt(0);
    return code >= 0x30a1 && code <= 0x30f6 ? String.fromCodePoint(code - 0x60) : ch;
  }).join('');
}

function addFinal(text, finalIndex) {
  const last = text.at(-1);
  if (!last) return text;
  const code = last.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return text;
  const syllable = code - 0xac00;
  if (syllable % 28 !== 0) return text;
  return text.slice(0, -1) + String.fromCharCode(code + finalIndex);
}

function lastVowel(text) {
  const code = text.charCodeAt(text.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return null;
  return Math.floor((code - 0xac00) / 28) % 21;
}

function vowelOnly(index) {
  return String.fromCharCode(0xac00 + (11 * 21 + index) * 28);
}

function hasParticleWa(text, index) {
  const before = text.slice(Math.max(0, index - 8), index);
  const after = text.slice(index + 1);
  if (/(これ|それ|あれ|わたし|わたくし|あなた|こちら|そちら|あちら|ここ|そこ|あそこ|きょう|にほんご?|かれ|かのじょ)$/.test(before)) return true;
  return /^(?:、|。|！|？|!|\?|$)/.test(after) && /(?:こんにち|こんばん)$/.test(before);
}

export function japaneseToHangul(kana) {
  const text = asHiragana(kana);
  let result = '';
  for (let i = 0; i < text.length;) {
    const ch = text[i];
    if (ch === 'っ') {
      result = addFinal(result, 19);
      i++;
      continue;
    }
    if (ch === 'ん') {
      let next = text[i + 1] || '';
      if (next === 'っ' || /[、。！？!?\s]/.test(next)) next = text[i + 2] || '';
      const finalIndex = /[ばびぶべぼぱぴぷぺぽまみむめも]/.test(next) ? 16 : /[かきくけこがぎぐげご]/.test(next) ? 21 : 4;
      result = addFinal(result, finalIndex) || (finalIndex === 21 ? '응' : '은');
      i++;
      continue;
    }
    if (ch === 'ー') {
      const vowel = lastVowel(result);
      if (vowel !== null) result += vowelOnly(vowel);
      i++;
      continue;
    }
    if (ch === '、' || ch === ',') {
      result = result.trimEnd() + ', ';
      i++;
      continue;
    }
    if (ch === '。' || ch === '！' || ch === '？' || ch === '!' || ch === '?') {
      result = result.trimEnd();
      i++;
      continue;
    }
    if (/\s/.test(ch)) {
      result += ' ';
      i++;
      continue;
    }
    const pair = text.slice(i, i + 2);
    if (contracted[pair]) {
      result += contracted[pair];
      i += 2;
      continue;
    }
    if (ch === 'は' && hasParticleWa(text, i)) {
      result += '와';
      i++;
      continue;
    }
    if (ch === 'へ' && /^へ(?=い(?:き|く|っ|こう))/.test(text.slice(i))) {
      result += '에';
      i++;
      continue;
    }
    if (ch === 'う' && lastVowel(result) === 8) {
      result += vowelOnly(8);
      i++;
      continue;
    }
    result += kanaToHangul[ch] || ch;
    i++;
  }
  return result.replace(/\s+/g, ' ').trim();
}
