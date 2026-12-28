/** Invented messages in the style of the period. X stands for a space. */
export interface Message {
  text: string;
  crib: string;
  english: string;
  cribEnglish: string;
}

export const MESSAGES: Message[] = [
  {
    text: "ANXALLEXBOOTEXWETTERVORHERSAGEXBISKAYAXWINDXNORDWEST",
    crib: "WETTERVORHERSAGE",
    english: "To all boats: weather forecast, Biscay, wind north-west.",
    cribEnglish: "weather forecast",
  },
  {
    text: "VONXSTATIONXSIEBENXKEINEXBESONDERENXEREIGNISSEXENDE",
    crib: "KEINEXBESONDERENXEREIGNISSE",
    english: "From station seven: nothing special to report. End.",
    cribEnglish: "nothing special to report",
  },
  {
    text: "MELDUNGXANXOBERKOMMANDOXDERXWEHRMACHTXNACHSCHUBXDA",
    crib: "OBERKOMMANDOXDERXWEHRMACHT",
    english: "Report to the armed forces high command: supplies are here.",
    cribEnglish: "armed forces high command",
  },
  {
    text: "UBOOTXVIERXGELEITZUGXGESICHTETXKURSXWESTXNEBEL",
    crib: "GELEITZUGXGESICHTET",
    english: "U-boat four: convoy sighted, course west, fog.",
    cribEnglish: "convoy sighted",
  },
];
