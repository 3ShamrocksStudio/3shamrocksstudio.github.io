/* Google's free AI service may not be offered to people in the EU, Iceland, Liechtenstein, Norway, Switzerland or the UK
   (ai.google.dev/gemini-api/terms, "Use Restrictions"). True when the device's time zone is one of theirs, so a page can say so before anything is sent.
   The same list as in the credits service. © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved. */
window.s3region=(function(){
  try{return /^(Europe\/(?!Istanbul|Kiev|Kyiv|Uzhgorod|Zaporozhye|Moscow|Minsk|Chisinau|Tiraspol|Belgrade|Sarajevo|Skopje|Podgorica|Tirane|Simferopol|Kaliningrad|Samara|Saratov|Volgograd|Ulyanovsk|Astrakhan|Kirov)|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|Arctic\/Longyearbyen|GB|Eire|Iceland|Poland|Portugal)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone||"");}
  catch(e){return false;}
})();
