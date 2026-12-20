// Devanagari to simple English letters: "ॐ नमः शिवाय" becomes "om namah shivaya".
// This gives a first version. A person corrects it in the content file where needed.

const CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", व: "v", ळ: "l",
  श: "sh", ष: "sh", स: "s", ह: "h", क़: "q", ख़: "kh", ग़: "g", ज़: "z", ड़: "d", ढ़: "dh", फ़: "f",
};
const VOWELS: Record<string, string> = {
  अ: "a", आ: "a", इ: "i", ई: "i", उ: "u", ऊ: "u", ऋ: "ri", ॠ: "ri", ऌ: "lri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o",
};
const SIGNS: Record<string, string> = {
  "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "ृ": "ri", "ॄ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o",
};
const LABIALS = "पफबभम";
const VIRAMA = "्";

function word(w: string, language: "sa" | "hi" | "mr") {
  const c = [...w];
  let out = "";
  for (let i = 0; i < c.length; i++) {
    const ch = c[i], next = c[i + 1];
    if (ch in CONSONANTS) {
      // ज्ञ is said differently in each language.
      if (ch === "ज" && next === VIRAMA && c[i + 2] === "ञ") {
        out += { sa: "jn", hi: "gy", mr: "dny" }[language];
        i += 2;
      } else out += CONSONANTS[ch];
      const after = c[i + 1];
      if (after === VIRAMA) i++;
      else if (after !== undefined && after in SIGNS) { out += SIGNS[after]; i++; }
      // Sanskrit keeps the last "a" (Rama). Hindi and Marathi usually drop it (Ram).
      else if (!(after === undefined && language !== "sa" && /[aeiou]/.test(out))) out += "a";
    } else if (ch in VOWELS) out += VOWELS[ch];
    else if (ch === "ं") out += next === undefined || LABIALS.includes(next) || "यरलवशषसह".includes(next) ? "m" : "n";
    else if (ch === "ँ") out += "n";
    else if (ch === "ः") out += "h";
    else if (ch === "ऽ") out += "'";
    else if (ch === "ॐ") out += "om";
    else if (/[०-९]/.test(ch)) out += String(ch.charCodeAt(0) - 0x966);
    else if (!/[\u0951\u0952\u1cd0-\u1cff\u200c\u200d]/.test(ch)) out += ch; // drop accent marks
  }
  return out;
}

export function transliterate(text: string, language: "sa" | "hi" | "mr" = "sa") {
  return text
    .normalize("NFC")
    .split("\n")
    .map((line) => {
      const plain = line.replace(/\s*[।॥]+\s*/g, " ").trim();
      const s = plain.split(/(\s+|[-,;!?.])/).map((p) => word(p, language)).join("");
      return s.charAt(0).toUpperCase() + s.slice(1);
    })
    .join("\n");
}
