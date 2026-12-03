export const zodiac = [
  ['aries', '牡羊座', '火', '♈'],
  ['taurus', '金牛座', '土', '♉'],
  ['gemini', '雙子座', '風', '♊'],
  ['cancer', '巨蟹座', '水', '♋'],
  ['leo', '獅子座', '火', '♌'],
  ['virgo', '處女座', '土', '♍'],
  ['libra', '天秤座', '風', '♎'],
  ['scorpio', '天蠍座', '水', '♏'],
  ['sagittarius', '射手座', '火', '♐'],
  ['capricorn', '摩羯座', '土', '♑'],
  ['aquarius', '水瓶座', '風', '♒'],
  ['pisces', '雙魚座', '水', '♓'],
].map(([slug, name, element, glyph]) => ({ slug, name, element, glyph }))
