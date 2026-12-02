/*
 * GenHup template bank — GENERATED FILE, DO NOT EDIT BY HAND.
 *
 * Source of truth:  data/templates.json
 * Regenerate with:  python tools/build_templates.py
 *
 * The same JSON is loaded directly by the Python desktop app, so a line added
 * there shows up in both apps.
 *
 * Structure, per post type and language:
 *   short / long : arrays of "structures". A structure is a list of pool ids,
 *                  rendered in order, one line each.
 *   pools        : pool id -> array of line variants.
 *
 * Placeholders: {brand} {item} {client} {mentions} {window} {reason}
 *               {whatsnew} {hours} {slots} {date}
 * A line whose placeholder has no value is dropped by the generator, unless no
 * variant in that pool survives (then sensible defaults are filled in).
 */
(function (global) {
  "use strict";

  var DATA = {
    "TEMPLATES": {
      "feedback": {
        "taglish": {
          "short": [
            [
              "hook",
              "core",
              "cta"
            ],
            [
              "core",
              "proof",
              "cta"
            ],
            [
              "hook",
              "core",
              "thanks"
            ],
            [
              "proof",
              "core",
              "cta"
            ],
            [
              "core",
              "urgency",
              "cta"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "proof",
              "thanks",
              "urgency",
              "cta"
            ],
            [
              "hook",
              "core",
              "detail",
              "proof",
              "cta"
            ],
            [
              "proof",
              "core",
              "detail",
              "thanks",
              "urgency",
              "cta"
            ],
            [
              "hook",
              "core",
              "thanks",
              "detail",
              "cta"
            ],
            [
              "core",
              "thanks",
              "proof",
              "detail",
              "urgency",
              "cta"
            ]
          ],
          "pools": {
            "hook": [
              "Another happy customer today! 🥰",
              "Ito yung dahilan kung bakit hindi ako tumitigil. 💯",
              "Hindi na ako magpapaliwanag — basahin mo na lang. 👀",
              "Legit feedback, walang edit, walang bayad. ✅",
              "Pasado na naman tayo sa customer natin! 🔥",
              "Receipt, hindi chika. 🧾",
              "Ganito ang bumubuo ng araw ko. 💌",
              "Sa mga nagdadalawang-isip pa — eto, tingnan mo. 😉",
              "Hindi ko inaasahan ito, pero salamat talaga. 🥹",
              "Screenshot muna bago matulog. 😌",
              "Konting kilig bago matapos ang araw. 💞",
              "Hayaan mo nang ang customer ang magsalita. 🗣️"
            ],
            "core": [
              "Salamat kay {client} sa ganda ng feedback sa {item} namin! 💕",
              "Sobrang satisfied si {client} sa {item} — at ayan, umulit pa ng order! 🙌",
              "Umorder si {client} ng {item}, at ito ang sinabi niya pagkatapos. 😍",
              "Isa pang kumpirmadong satisfied customer para sa {item} ng {brand}! ✨",
              "Feedback galing kay {client} — hindi namin pinilit, siya mismo ang nag-message. 🤍",
              "Nasa inyo na ang hatol: panalo ang {item} namin. 👑",
              "Smooth na transaction na naman — salamat sa tiwala! 🤝",
              "Ganito ang laman ng inbox ko araw-araw, at hindi ako nagsasawa. 💬",
              "Walang hassle, walang drama — satisfied agad si {client}. 😄",
              "Sulit na sulit daw ang {item}, sabi mismo ni {client}. 💸",
              "Panibagong order, panibagong satisfied customer para sa {brand}. 🎯",
              "Nag-message si {client} para lang magpasalamat — ito ang sinabi niya. 💌"
            ],
            "proof": [
              "Dumadami na ang satisfied customers — sumali ka na. 📈",
              "Walang pabida dito, puro totoong review lang. 🧡",
              "Ilang buwan na tayo sa negosyong ito at buo pa rin ang tiwala nila. 🙏",
              "Marami nang umorder, pero mas marami pa ang umulit. 🔁",
              "Legit seller, legit items, legit feedback. 🛡️",
              "Kaya hindi ako nauubusan ng customer — quality talaga. 💎",
              "Walang bayad na review dito, puro ramdam na service. 💯",
              "Tingnan mo ang mga naunang post ko — ganito rin lahat. 🔎",
              "Hindi lang isa, hindi lang dalawa — ganito na araw-araw. 🗂️"
            ],
            "detail": [
              "Fast transaction, maayos ang packaging, at on-time ang delivery. 📦",
              "Kinakausap ko lahat ng customer ko nang maayos — hindi ka basta order lang dito. 💬",
              "Sarili kong kamay ang nag-check sa order bago ipadala. ✋",
              "Kung may tanong ka, sasagutin ko — kahit paulit-ulit pa. 😄",
              "Pwede mong i-check ang mga previous feedback post ko, lahat totoo. 🔎",
              "Secured ang transaction at may updates ka habang on the way pa. 🚚",
              "May after-sales pa ako — hindi kita iiwan pagkatapos mong magbayad. 🤝",
              "Gagabayan kita step by step kung first time mo pa lang. 🧭"
            ],
            "thanks": [
              "Maraming salamat, {mentions}! Bahagi ka ng paglago nito. 🙏",
              "Shoutout sa iyo, {mentions} — salamat sa tiwala! 💖",
              "Salamat ulit {mentions}, hinihintay na kita sa susunod na order. 😊",
              "Grabe, {mentions}, ikaw na talaga ang pinaka-supportive. 🥹",
              "Dedicated post ito para sa iyo, {mentions}. 🫶",
              "Ingat ka palagi, {mentions}, at salamat sa suporta! ✨",
              "Salamat talaga, {mentions} — ikaw ang dahilan kung bakit tuloy pa rin ito. 🙏",
              "Isa ka sa mga unang nagtiwala, {mentions}. Hindi ko yun makakalimutan. 💫"
            ],
            "urgency": [
              "Limited na lang ang stocks, kaya huwag ka nang magtagal. ⏳",
              "Mabilis mawala ang available slots, kaya mag-message ka na. 🏃",
              "Ngayon lang ang price na ito — bukas, baka iba na. 💸",
              "Konti na lang ang natitira para sa batch na ito. 📉",
              "First come, first served talaga dito. 🎯",
              "Pwede pa akong tumanggap ng orders ngayong araw. 🗓️",
              "Konti na lang ang slot, baka maunahan ka pa. ⌛",
              "Huwag mo nang hintaying mag-sold out ulit. 🔔"
            ],
            "cta": [
              "Mag-message ka lang, ako na bahala sa iyo. 💌",
              "Order na, bago pa maubos! 🛒",
              "DM mo ako para sa kumpletong price list. 📲",
              "Interesado? Comment ka lang ng ME at ako na ang bahala. ✍️",
              "Available pa tayo — sabihin mo lang kung ano ang kailangan mo. 🤗",
              "Tara, ikaw naman ang susunod na satisfied customer. 😎",
              "Chat mo na ako para hindi ka mahuli. ⚡",
              "Reserve mo na ngayon habang may stock pa. 📌",
              "Bukas ang inbox ko — sagot ko lahat. 📬"
            ]
          }
        },
        "tagalog": {
          "short": [
            [
              "hook",
              "core",
              "cta"
            ],
            [
              "core",
              "proof",
              "cta"
            ],
            [
              "hook",
              "core",
              "thanks"
            ],
            [
              "core",
              "urgency",
              "cta"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "proof",
              "thanks",
              "urgency",
              "cta"
            ],
            [
              "hook",
              "core",
              "detail",
              "proof",
              "cta"
            ],
            [
              "proof",
              "core",
              "detail",
              "thanks",
              "cta"
            ],
            [
              "core",
              "thanks",
              "detail",
              "urgency",
              "cta"
            ]
          ],
          "pools": {
            "hook": [
              "Isa pang kuntentong mamimili ngayong araw! 🥰",
              "Ito ang dahilan kung bakit hindi ako sumusuko. 💯",
              "Tunay na puna, walang binago. ✅",
              "Para sa mga nag-aalinlangan pa, eto ang katibayan. 👀",
              "Buo pa rin ang tiwala nila sa amin. 🔥",
              "Hindi kuwento — may katibayan. 🧾",
              "Hayaan nating ang mamimili ang magsalita. 🗣️",
              "Ganito ang nagpapasaya sa akin araw-araw. 💌"
            ],
            "core": [
              "Salamat kay {client} sa napakagandang puna sa {item} namin! 💕",
              "Lubos na nasiyahan si {client} sa {item} at muli pang umorder. 🙌",
              "Umorder si {client} ng {item}, at ito ang kaniyang sinabi. 😍",
              "Isa na namang nasiyahang mamimili para sa {item} ng {brand}. ✨",
              "Puna mula kay {client} — siya mismo ang nagpadala ng mensahe. 🤍",
              "Nasa inyo na ang hatol: panalo ang aming {item}. 👑",
              "Maayos na transaksyon muli — salamat sa tiwala! 🤝",
              "Sulit na sulit daw ang {item}, sabi mismo ni {client}. 💸"
            ],
            "proof": [
              "Dumarami na ang mga nasisiyahang mamimili — sumama ka na. 📈",
              "Walang pagmamalabis dito, tunay na puna lamang. 🧡",
              "Mga buwan na kaming nagsisilbi at buo pa rin ang kanilang tiwala. 🙏",
              "Marami nang umorder, ngunit mas marami ang muling umorder. 🔁",
              "Mapagkakatiwalaang nagtitinda, tunay na paninda. 🛡️",
              "Kaya hindi kami nauubusan ng mamimili — maganda ang kalidad. 💎",
              "Tingnan ninyo ang mga naunang paskil — ganito rin lahat. 🔎"
            ],
            "detail": [
              "Mabilis ang transaksyon, maayos ang balot, at nasa oras ang paghahatid. 📦",
              "Kinakausap ko nang maayos ang bawat mamimili. 💬",
              "Ako mismo ang tumitingin sa bawat order bago ipadala. ✋",
              "Kung may katanungan ka, sasagutin ko ito nang buong husay. 😄",
              "Maaari mong tingnan ang mga naunang puna — lahat tunay. 🔎",
              "Ligtas ang transaksyon at may abiso ka habang nasa daan pa. 🚚",
              "Hindi kita iiwan matapos ang bayad — may tulong pa rin. 🤝"
            ],
            "thanks": [
              "Maraming salamat, {mentions}! Bahagi ka ng paglago nito. 🙏",
              "Pagpupugay sa iyo, {mentions} — salamat sa tiwala! 💖",
              "Salamat muli, {mentions}, hinihintay ko ang susunod mong order. 😊",
              "Para sa iyo ang paskil na ito, {mentions}. 🫶",
              "Ingat ka palagi, {mentions}, at salamat sa suporta! ✨",
              "Isa ka sa mga unang nagtiwala, {mentions}. Salamat talaga. 💫"
            ],
            "urgency": [
              "Kakaunti na lamang ang natitirang paninda. ⏳",
              "Mabilis maubos ang mga bakanteng puwesto, mag-mensahe ka na. 🏃",
              "Ngayon lamang ang halagang ito. 💸",
              "Konti na lamang ang natitira sa batch na ito. 📉",
              "Unang dumating, unang pagsisilbihan. 🎯",
              "Huwag nang hintaying maubos muli. 🔔"
            ],
            "cta": [
              "Mag-mensahe ka lamang, ako na ang bahala. 💌",
              "Umorder na bago pa maubos! 🛒",
              "Padalhan mo ako ng mensahe para sa buong talaan ng halaga. 📲",
              "Interesado? Magkomento lamang ng AKO at ako na ang bahala. ✍️",
              "Bukas pa kami — sabihin mo lamang ang kailangan mo. 🤗",
              "Halika, ikaw naman ang susunod na masisiyahan. 😎",
              "Bukas ang aking mensahe — sasagutin ko lahat. 📬"
            ]
          }
        },
        "english": {
          "short": [
            [
              "hook",
              "core",
              "cta"
            ],
            [
              "core",
              "proof",
              "cta"
            ],
            [
              "hook",
              "core",
              "thanks"
            ],
            [
              "core",
              "urgency",
              "cta"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "proof",
              "thanks",
              "urgency",
              "cta"
            ],
            [
              "hook",
              "core",
              "detail",
              "proof",
              "cta"
            ],
            [
              "proof",
              "core",
              "detail",
              "thanks",
              "cta"
            ],
            [
              "core",
              "thanks",
              "detail",
              "urgency",
              "cta"
            ]
          ],
          "pools": {
            "hook": [
              "Another happy customer today! 🥰",
              "This is exactly why I keep doing this. 💯",
              "I will let the message speak for itself. 👀",
              "Real feedback, nothing edited, nothing paid for. ✅",
              "Still winning hearts over here. 🔥",
              "Receipts, not promises. 🧾",
              "For everyone still thinking about it — read this. 😉",
              "One screenshot before I call it a night. 😌",
              "Let the customer do the talking. 🗣️"
            ],
            "core": [
              "Huge thanks to {client} for the lovely feedback on our {item}! 💕",
              "{client} loved the {item} so much they ordered again. 🙌",
              "{client} ordered our {item}, and here is what they said after. 😍",
              "One more satisfied customer for the {item} of {brand}. ✨",
              "Unprompted feedback from {client} — they messaged me first. 🤍",
              "The verdict is in: our {item} delivers. 👑",
              "Another smooth transaction, thank you for the trust! 🤝",
              "{client} says the {item} was worth every peso. 💸",
              "New order, new satisfied customer for {brand}. 🎯"
            ],
            "proof": [
              "The list of happy customers keeps growing — join them. 📈",
              "No exaggeration here, just honest reviews. 🧡",
              "Months in business and the trust is still intact. 🙏",
              "Plenty have ordered, but even more have reordered. 🔁",
              "Legit seller, legit items, legit feedback. 🛡️",
              "Quality is the only reason this keeps going. 💎",
              "Scroll through my older posts — they all read like this. 🔎"
            ],
            "detail": [
              "Fast transaction, careful packaging, on-time delivery. 📦",
              "I talk to every customer properly — you are not just an order here. 💬",
              "I check every order myself before it ships. ✋",
              "Ask me anything, I will answer as many times as you need. 😄",
              "Feel free to scroll through my previous feedback posts. 🔎",
              "Secured transaction with updates while it is on the way. 🚚",
              "After-sales included — I do not disappear once you have paid. 🤝",
              "First time ordering? I will walk you through it. 🧭"
            ],
            "thanks": [
              "Thank you so much, {mentions}! You are part of this growth. 🙏",
              "Shoutout to you, {mentions} — thank you for the trust! 💖",
              "Thanks again {mentions}, already looking forward to your next order. 😊",
              "This post is dedicated to you, {mentions}. 🫶",
              "Take care always, {mentions}, and thank you for the support! ✨",
              "You were one of the first to trust this, {mentions}. I remember. 💫"
            ],
            "urgency": [
              "Stocks are limited, so do not sit on this one. ⏳",
              "Slots fill up fast, message me now. 🏃",
              "This price is for today only. 💸",
              "Only a few left in this batch. 📉",
              "Strictly first come, first served. 🎯",
              "Do not wait for it to sell out again. 🔔"
            ],
            "cta": [
              "Just send a message and I will take care of the rest. 💌",
              "Order now before it runs out! 🛒",
              "DM me for the complete price list. 📲",
              "Interested? Comment ME and I will reach out. ✍️",
              "Still accepting orders — tell me what you need. 🤗",
              "Come on, be the next satisfied customer. 😎",
              "Reserve yours while stock lasts. 📌"
            ]
          }
        }
      },
      "maintenance": {
        "taglish": {
          "short": [
            [
              "hook",
              "core",
              "closing"
            ],
            [
              "core",
              "reassure",
              "closing"
            ],
            [
              "hook",
              "core",
              "reassure"
            ],
            [
              "core",
              "advice",
              "closing"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "reason",
              "reassure",
              "advice",
              "closing"
            ],
            [
              "hook",
              "core",
              "reassure",
              "advice",
              "thanks",
              "closing"
            ],
            [
              "core",
              "reason",
              "advice",
              "reassure",
              "thanks"
            ],
            [
              "hook",
              "core",
              "reason",
              "advice",
              "reassure",
              "closing"
            ]
          ],
          "pools": {
            "hook": [
              "📢 MAINTENANCE ANNOUNCEMENT 📢",
              "Pasintabi, may maintenance muna tayo. 🛠️",
              "Heads up sa lahat ng user! ⚠️",
              "Maliit na downtime lang, pero sinasabi ko na sa inyo agad. 🔧",
              "Scheduled maintenance na naman tayo. 🧰",
              "Announcement para sa mga naghihintay. 📌",
              "Maikling abiso lang po. 📣",
              "Heads up bago kayo mag-order. ⚠️"
            ],
            "core": [
              "Temporarily offline muna ang {brand} ngayong {window}. ⏰",
              "May scheduled maintenance tayo sa {window}, kaya hindi muna available ang service. 🔌",
              "Pansamantalang pahinga para sa {brand} sa {window}. 💤",
              "Hindi muna makakapag-order sa {window} dahil may inaayos kami sa system. 🛠️",
              "Down muna tayo sa {window} — maikli lang, promise. ⌛",
              "Isasara namin ang transactions sa {window} para sa maintenance. 🚧",
              "Isasara ko muna ang orders sa {window} habang inaayos ko ang system. 🔧",
              "Offline ang {brand} sa {window} — babalik agad pagkatapos. 🔁"
            ],
            "reason": [
              "Dahilan: {reason}. 📋",
              "Ginagawa ito para sa {reason}. 🔍",
              "May inaayos kaming {reason} para mas maging smooth ang gamit mo. ⚙️",
              "Kailangan lang nito dahil sa {reason}. 📝",
              "May inaayos lang akong {reason} — mabilis lang ito. 🧑‍💻"
            ],
            "reassure": [
              "Safe ang lahat ng data at orders mo — walang mawawala. 🔐",
              "Pagbalik natin, mas mabilis at mas maayos na ang serbisyo. ⚡",
              "Hindi maaapektuhan ang mga naka-process nang order. ✅",
              "Normal na agad ang lahat pagkatapos ng maintenance. 🔄",
              "Nandito pa rin ako kung may tanong ka habang offline. 💬",
              "Walang kaltas sa bayad mo, tuloy pa rin ang slots mo. 🧾",
              "Kung nakabayad ka na, naka-record na yan — tuloy pa rin. 📒"
            ],
            "advice": [
              "Kung may urgent order ka, mag-message ka na bago pa magsimula. 🏃",
              "Makakabuti kung ngayon pa kayo mag-order para hindi kayo maabala. 🛒",
              "I-screenshot mo na lang ang order mo at ipapadala natin pagkatapos. 📸",
              "Abangan ninyo ang post ko pagka-online na ulit tayo. 👀",
              "Kung hindi mo makita ang page, maintenance lang yun, hindi nawala. 🙂",
              "Mag-iwan ka lang ng message, sagutin ko lahat pagbalik ko. 📬"
            ],
            "thanks": [
              "Salamat sa pag-unawa, {mentions}! 🙏",
              "Pasensya na sa abala, {mentions}. 🫶",
              "Salamat sa pasensya ninyo, {mentions}. 💖",
              "Heads up sa iyo, {mentions}, para alam mo agad. 📣",
              "Pinapaalam ko sa iyo, {mentions}, para hindi ka maghintay nang wala. 📌"
            ],
            "closing": [
              "Salamat sa pag-unawa, mga ka-{brand}! 🙏",
              "Abangan niyo ang update ko mamaya. 📲",
              "Maraming salamat sa pasensya ninyo. 💕",
              "Babalik agad tayo, promise. 🤞",
              "Ingat kayo at see you mamaya. 👋",
              "Salamat sa pasensya — balik tayo agad. 🔁"
            ]
          }
        },
        "tagalog": {
          "short": [
            [
              "hook",
              "core",
              "closing"
            ],
            [
              "core",
              "reassure",
              "closing"
            ],
            [
              "hook",
              "core",
              "reassure"
            ],
            [
              "core",
              "advice",
              "closing"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "reason",
              "reassure",
              "advice",
              "closing"
            ],
            [
              "hook",
              "core",
              "reassure",
              "advice",
              "thanks",
              "closing"
            ],
            [
              "core",
              "reason",
              "advice",
              "reassure",
              "thanks"
            ],
            [
              "hook",
              "core",
              "reason",
              "advice",
              "reassure",
              "closing"
            ]
          ],
          "pools": {
            "hook": [
              "📢 ABISO SA PAGKUKUMPUNI 📢",
              "Paumanhin, may pagkukumpuni muna tayo. 🛠️",
              "Pansinin po ang abisong ito. ⚠️",
              "Maikling pagsasara lamang, ngunit ipinaaalam ko agad. 🔧",
              "Nakatakdang pagkukumpuni muli. 🧰",
              "Abiso para sa mga naghihintay. 📌",
              "Maikling paalala lamang po. 📣"
            ],
            "core": [
              "Pansamantalang sarado ang {brand} ngayong {window}. ⏰",
              "May nakatakdang pagkukumpuni sa {window}, kaya hindi muna magagamit ang serbisyo. 🔌",
              "Pansamantalang pahinga para sa {brand} sa {window}. 💤",
              "Hindi muna makakapag-order sa {window} dahil may inaayos sa sistema. 🛠️",
              "Sarado muna kami sa {window} — maikli lamang ito. ⌛",
              "Ititigil muna ang mga transaksyon sa {window} para sa pagkukumpuni. 🚧",
              "Sarado ang {brand} sa {window}, at babalik agad pagkatapos. 🔁"
            ],
            "reason": [
              "Dahilan: {reason}. 📋",
              "Ginagawa ito para sa {reason}. 🔍",
              "May inaayos kaming {reason} upang mapabuti ang serbisyo. ⚙️",
              "Kailangan lamang ito dahil sa {reason}. 📝",
              "May inaayos lamang akong {reason} — mabilis lamang ito. 🧑‍💻"
            ],
            "reassure": [
              "Ligtas ang lahat ng inyong datos at order — walang mawawala. 🔐",
              "Sa aming pagbabalik, mas mabilis na ang serbisyo. ⚡",
              "Hindi maaapektuhan ang mga naprosesong order. ✅",
              "Magiging normal agad ang lahat pagkatapos nito. 🔄",
              "Narito pa rin ako kung may katanungan habang sarado. 💬",
              "Kung nakabayad na kayo, nakatala na iyon — tuloy pa rin. 📒"
            ],
            "advice": [
              "Kung may madaliang order kayo, mag-mensahe na bago magsimula. 🏃",
              "Mainam na umorder na ngayon upang hindi kayo maabala. 🛒",
              "Kuhanan na lamang ng larawan ang inyong order at ipadala pagkatapos. 📸",
              "Abangan ang aking paskil kapag bukas na kami muli. 👀",
              "Mag-iwan lamang ng mensahe at sasagutin ko pagbalik. 📬"
            ],
            "thanks": [
              "Salamat sa inyong pag-unawa, {mentions}! 🙏",
              "Paumanhin sa abala, {mentions}. 🫶",
              "Salamat sa inyong pagtitiis, {mentions}. 💖",
              "Abiso sa iyo, {mentions}, upang alam mo agad. 📣"
            ],
            "closing": [
              "Salamat sa inyong pag-unawa! 🙏",
              "Abangan ang aking abiso mamaya. 📲",
              "Maraming salamat sa inyong pagtitiis. 💕",
              "Babalik kaagad kami. 🤞",
              "Mag-ingat kayo at hanggang mamaya. 👋"
            ]
          }
        },
        "english": {
          "short": [
            [
              "hook",
              "core",
              "closing"
            ],
            [
              "core",
              "reassure",
              "closing"
            ],
            [
              "hook",
              "core",
              "reassure"
            ],
            [
              "core",
              "advice",
              "closing"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "reason",
              "reassure",
              "advice",
              "closing"
            ],
            [
              "hook",
              "core",
              "reassure",
              "advice",
              "thanks",
              "closing"
            ],
            [
              "core",
              "reason",
              "advice",
              "reassure",
              "thanks"
            ],
            [
              "hook",
              "core",
              "reason",
              "advice",
              "reassure",
              "closing"
            ]
          ],
          "pools": {
            "hook": [
              "📢 MAINTENANCE ANNOUNCEMENT 📢",
              "Quick heads up — we are going into maintenance. 🛠️",
              "Attention, everyone! ⚠️",
              "Short downtime ahead, telling you early. 🔧",
              "Scheduled maintenance time again. 🧰",
              "Announcement for everyone waiting. 📌",
              "Heads up before you place an order. 📣"
            ],
            "core": [
              "{brand} will be temporarily offline on {window}. ⏰",
              "We have scheduled maintenance on {window}, so the service will be unavailable. 🔌",
              "A short break for {brand} on {window}. 💤",
              "Orders will not go through on {window} while we fix things on the system. 🛠️",
              "We are down on {window} — it will be brief, promise. ⌛",
              "Transactions are closed on {window} for maintenance. 🚧",
              "I am closing orders on {window} while I work on the system. 🔧"
            ],
            "reason": [
              "Reason: {reason}. 📋",
              "This is being done for {reason}. 🔍",
              "We are working on {reason} to make this smoother for you. ⚙️",
              "It is needed because of {reason}. 📝",
              "Just sorting out {reason} — it will not take long. 🧑‍💻"
            ],
            "reassure": [
              "All your data and orders are safe — nothing will be lost. 🔐",
              "When we are back, everything will be faster and cleaner. ⚡",
              "Already processed orders are not affected. ✅",
              "Everything returns to normal right after maintenance. 🔄",
              "I am still here if you have questions while we are offline. 💬",
              "If you have already paid, it is recorded — your slot stays. 📒"
            ],
            "advice": [
              "If you have an urgent order, message me before it starts. 🏃",
              "Best to order now so you are not held up. 🛒",
              "Screenshot your order and send it once we are back. 📸",
              "Watch out for my post once we are online again. 👀",
              "Leave a message and I will answer everything when I am back. 📬"
            ],
            "thanks": [
              "Thank you for understanding, {mentions}! 🙏",
              "Sorry for the trouble, {mentions}. 🫶",
              "Thank you for your patience, {mentions}. 💖",
              "Heads up to you, {mentions}, so you know early. 📣"
            ],
            "closing": [
              "Thank you for understanding! 🙏",
              "Watch for my update later. 📲",
              "Thanks so much for your patience. 💕",
              "We will be back shortly, promise. 🤞",
              "Take care and see you later. 👋"
            ]
          }
        }
      },
      "update": {
        "taglish": {
          "short": [
            [
              "hook",
              "core",
              "cta"
            ],
            [
              "core",
              "benefit",
              "cta"
            ],
            [
              "hook",
              "core",
              "benefit"
            ],
            [
              "core",
              "detail",
              "cta"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "detail",
              "benefit",
              "thanks",
              "cta"
            ],
            [
              "hook",
              "core",
              "benefit",
              "detail",
              "urgency",
              "cta"
            ],
            [
              "core",
              "detail",
              "benefit",
              "thanks",
              "cta"
            ],
            [
              "hook",
              "core",
              "detail",
              "benefit",
              "urgency",
              "cta"
            ]
          ],
          "pools": {
            "hook": [
              "🚀 UPDATE NA NAMAN TAYO! 🚀",
              "Bagong update, bagong ganda. ✨",
              "Hinihintay niyo ba ito? Eto na. 👀",
              "May bago na tayo, at gusto kong malaman niyo agad. 📣",
              "Hindi ako tumitigil sa pag-improve. 📈",
              "Fresh update, straight from the dev side. 🧑‍💻",
              "Deployed na! 🚀",
              "Bagong version, live na. 🟢",
              "May pasabog akong update ngayon. 💣"
            ],
            "core": [
              "Naidagdag na natin: {whatsnew}! 🎉",
              "Live na ang bagong update ng {brand}: {whatsnew}. ✅",
              "May bagong feature na tayo — {whatsnew}. 🆕",
              "In-update na namin ang {item}: {whatsnew}. 🔧",
              "Eto ang pinaka-bago sa {brand}: {whatsnew}. 💡",
              "Rolled out na ang {whatsnew} sa lahat. 🌐",
              "Live na ang {whatsnew} — pwede mo nang subukan ngayon. 🟢",
              "Ayan na, natapos ko na rin ang {whatsnew}. 🛠️"
            ],
            "detail": [
              "Pinagtrabahuhan ko ito nang matagal, kaya sana magustuhan niyo. 🛠️",
              "Base ito sa mga suggestion niyo — pinakinggan ko talaga. 👂",
              "Maliit na bagay, pero malaking ginhawa sa paggamit. 🤏",
              "Mas mabilis, mas malinis, at mas madaling gamitin ngayon. ⚡",
              "Hindi na kailangang mag-update nang manu-mano, automatic na. 🔄",
              "Tested na bago i-release, kaya smooth na dapat. ✅",
              "Overnight ko ito inayos para handa na pagkagising niyo. 🌙",
              "Walang downtime — tuloy lang ang orders habang ini-update. ✅",
              "Na-fix ko na rin ang mga na-report ninyong bug. 🐞"
            ],
            "benefit": [
              "Ibig sabihin, mas bilis mong matatapos ang kailangan mo. ⏱️",
              "Mas kaunting hassle para sa iyo, mas mabilis na service. 🙌",
              "Makikita mo agad ang pagbabago sa susunod mong gamit. 👁️",
              "Panalo ito lalo na sa mga regular na customer. 🏆",
              "Sulit ang pag-antay niyo, promise. 💯",
              "Mas kaunting click, mas mabilis matapos. 🖱️"
            ],
            "urgency": [
              "Try mo na ngayon habang fresh pa. 🔥",
              "Sabihin mo agad kung may makita kang mali, aayusin ko kaagad. 🐞",
              "Limited slots pa rin, kaya samantalahin mo na. ⏳",
              "Ngayon ang pinakamagandang panahon para mag-order. 🗓️",
              "Subukan mo na at sabihin mo agad kung ano ang nararamdaman mo. 👇"
            ],
            "thanks": [
              "Salamat sa suporta at feedback, {mentions}! 🙏",
              "Shoutout kay {mentions} sa suggestion — nagawa na natin. 💡",
              "Para sa iyo ito, {mentions}. 💖",
              "Salamat sa patience ninyo, {mentions}. 🫶",
              "Ikaw ang unang nag-report nito, {mentions} — salamat! 🐞"
            ],
            "cta": [
              "Try mo na at sabihin mo sa akin ang experience mo. 💬",
              "Mag-message ka lang kung may tanong sa bagong update. 📲",
              "I-share mo na sa mga kaibigan mo. 🔁",
              "Available pa ang orders — chat mo lang ako. 🛒",
              "Sabihin mo kung ano pa ang gusto mong idagdag. ✍️",
              "Kung may mapansin kang bug, sabihin mo agad — aayusin ko. 🐛"
            ]
          }
        },
        "tagalog": {
          "short": [
            [
              "hook",
              "core",
              "cta"
            ],
            [
              "core",
              "benefit",
              "cta"
            ],
            [
              "hook",
              "core",
              "benefit"
            ],
            [
              "core",
              "detail",
              "cta"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "detail",
              "benefit",
              "thanks",
              "cta"
            ],
            [
              "hook",
              "core",
              "benefit",
              "detail",
              "urgency",
              "cta"
            ],
            [
              "core",
              "detail",
              "benefit",
              "thanks",
              "cta"
            ],
            [
              "hook",
              "core",
              "detail",
              "benefit",
              "urgency",
              "cta"
            ]
          ],
          "pools": {
            "hook": [
              "🚀 MAY BAGONG PAGBABAGO! 🚀",
              "Bagong pagbabago, bagong ganda. ✨",
              "Hinihintay niyo ba ito? Narito na. 👀",
              "May bago kami, at ipinapaalam ko agad. 📣",
              "Hindi kami tumitigil sa pagpapabuti. 📈",
              "Sariwang abiso mula sa amin. 🧑‍💻",
              "Nailabas na ang bagong bersyon. 🟢"
            ],
            "core": [
              "Naidagdag na namin: {whatsnew}! 🎉",
              "Nakalabas na ang bagong pagbabago ng {brand}: {whatsnew}. ✅",
              "May bagong tampok na kami — {whatsnew}. 🆕",
              "Napabuti na namin ang {item}: {whatsnew}. 🔧",
              "Ito ang pinakabago sa {brand}: {whatsnew}. 💡",
              "Nailabas na ang {whatsnew} sa lahat. 🌐",
              "Magagamit na ninyo ngayon ang {whatsnew}. 🟢"
            ],
            "detail": [
              "Matagal kong pinaghirapan ito, sana magustuhan ninyo. 🛠️",
              "Nakabatay ito sa inyong mga mungkahi — pinakinggan ko talaga. 👂",
              "Maliit na bagay, ngunit malaking ginhawa sa paggamit. 🤏",
              "Mas mabilis, mas malinis, at mas madaling gamitin ngayon. ⚡",
              "Hindi na kailangang gawin nang manu-mano, kusa na ito. 🔄",
              "Nasuri na bago ilabas, kaya maayos na dapat. ✅",
              "Naayos ko na rin ang mga naiulat ninyong depekto. 🐞"
            ],
            "benefit": [
              "Ibig sabihin, mas mabilis mong matatapos ang kailangan mo. ⏱️",
              "Mas kaunting abala sa inyo, mas mabilis na serbisyo. 🙌",
              "Makikita ninyo agad ang pagbabago sa susunod na paggamit. 👁️",
              "Panalo ito lalo na sa mga palagiang mamimili. 🏆",
              "Sulit ang paghihintay ninyo. 💯"
            ],
            "urgency": [
              "Subukan ninyo na ngayon habang sariwa pa. 🔥",
              "Sabihin agad kung may mapansin kayong mali, aayusin ko kaagad. 🐞",
              "Kakaunti pa rin ang puwesto, samantalahin na ninyo. ⏳",
              "Ngayon ang pinakamainam na panahon para umorder. 🗓️"
            ],
            "thanks": [
              "Salamat sa suporta at puna, {mentions}! 🙏",
              "Pagpupugay kay {mentions} sa mungkahi — nagawa na namin. 💡",
              "Para sa inyo ito, {mentions}. 💖",
              "Salamat sa inyong pagtitiis, {mentions}. 🫶"
            ],
            "cta": [
              "Subukan ninyo at sabihin sa akin ang inyong karanasan. 💬",
              "Mag-mensahe lamang kung may katanungan sa bagong pagbabago. 📲",
              "Ibahagi ninyo na sa inyong mga kaibigan. 🔁",
              "Bukas pa ang mga order — mag-mensahe lamang. 🛒",
              "Sabihin ninyo kung ano pa ang nais ninyong idagdag. ✍️"
            ]
          }
        },
        "english": {
          "short": [
            [
              "hook",
              "core",
              "cta"
            ],
            [
              "core",
              "benefit",
              "cta"
            ],
            [
              "hook",
              "core",
              "benefit"
            ],
            [
              "core",
              "detail",
              "cta"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "detail",
              "benefit",
              "thanks",
              "cta"
            ],
            [
              "hook",
              "core",
              "benefit",
              "detail",
              "urgency",
              "cta"
            ],
            [
              "core",
              "detail",
              "benefit",
              "thanks",
              "cta"
            ],
            [
              "hook",
              "core",
              "detail",
              "benefit",
              "urgency",
              "cta"
            ]
          ],
          "pools": {
            "hook": [
              "🚀 NEW UPDATE IS LIVE! 🚀",
              "New update, new look. ✨",
              "Have you been waiting for this? Here it is. 👀",
              "Something new just shipped, and you should know first. 📣",
              "Still improving, never stopping. 📈",
              "Fresh update, straight from the dev side. 🧑‍💻",
              "Just deployed! 🚀",
              "New version is live. 🟢"
            ],
            "core": [
              "Just added: {whatsnew}! 🎉",
              "The newest {brand} update is live: {whatsnew}. ✅",
              "We have a new feature — {whatsnew}. 🆕",
              "We improved the {item}: {whatsnew}. 🔧",
              "Here is the latest for {brand}: {whatsnew}. 💡",
              "{whatsnew} has been rolled out to everyone. 🌐",
              "{whatsnew} is live — you can try it right now. 🟢"
            ],
            "detail": [
              "I worked on this for a while, so I hope you like it. 🛠️",
              "This came straight from your suggestions — I was listening. 👂",
              "A small thing, but a big relief in daily use. 🤏",
              "Faster, cleaner, and easier to use now. ⚡",
              "No manual steps needed anymore, it is automatic. 🔄",
              "Tested before release, so it should be smooth. ✅",
              "Built overnight so it would be ready when you woke up. 🌙",
              "Zero downtime — orders kept running the whole time. ✅",
              "The bugs you reported are fixed too. 🐞"
            ],
            "benefit": [
              "That means you finish what you need faster. ⏱️",
              "Less hassle for you, quicker service from me. 🙌",
              "You will notice the difference the next time you use it. 👁️",
              "A real win especially for regular customers. 🏆",
              "Worth the wait, promise. 💯",
              "Fewer clicks, less waiting. 🖱️"
            ],
            "urgency": [
              "Try it now while it is fresh. 🔥",
              "Tell me right away if something looks off and I will fix it. 🐞",
              "Slots are still limited, so take the chance. ⏳",
              "Now is the best time to order. 🗓️"
            ],
            "thanks": [
              "Thank you for the support and feedback, {mentions}! 🙏",
              "Shoutout to {mentions} for the suggestion — it is done. 💡",
              "This one is for you, {mentions}. 💖",
              "Thanks for your patience, {mentions}. 🫶",
              "You reported this first, {mentions} — thank you! 🐞"
            ],
            "cta": [
              "Try it and tell me how it goes. 💬",
              "Message me if you have questions about the update. 📲",
              "Share it with your friends. 🔁",
              "Orders are still open — just chat me. 🛒",
              "Tell me what you want added next. ✍️",
              "Spot a bug? Tell me and I will patch it. 🐛"
            ]
          }
        }
      },
      "online": {
        "taglish": {
          "short": [
            [
              "hook",
              "core",
              "cta"
            ],
            [
              "core",
              "slots",
              "cta"
            ],
            [
              "hook",
              "core",
              "slots"
            ],
            [
              "core",
              "hours",
              "cta"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "hours",
              "slots",
              "promise",
              "cta"
            ],
            [
              "hook",
              "core",
              "slots",
              "promise",
              "thanks",
              "cta"
            ],
            [
              "core",
              "hours",
              "promise",
              "slots",
              "cta"
            ],
            [
              "hook",
              "core",
              "promise",
              "hours",
              "slots",
              "cta"
            ]
          ],
          "pools": {
            "hook": [
              "🟢 ONLINE NA AKO! 🟢",
              "Gising na ang dev, bukas na ang shop. ☕",
              "Andito na ako, ready na tayo. 💻",
              "Open na tayo ngayong araw! 🔓",
              "Check mo inbox mo, sasagot na ako. 💬",
              "Nasa laptop na ako — let us work. ⌨️",
              "Online na ulit! 🟢",
              "Balik-abang na ako sa inbox. 📬"
            ],
            "core": [
              "Online na ako ngayon at tumatanggap na ng orders. ✅",
              "Active na ang {brand} — pwede na kayong mag-message. 📲",
              "Andito na ako at available para sa {item}. 🛒",
              "Bukas na tayo, mabilis ang sagot ko ngayon. ⚡",
              "Ready na akong sumagot sa lahat ng inquiries. 🙋",
              "Nag-online ako para sa inyo, kaya sulitin natin. 😄",
              "Bukas na ang orders — sagot ko lahat ng message ngayon. ✅",
              "Nandito na ako, walang ibang gagawin kundi sagutin kayo. 💬"
            ],
            "hours": [
              "Available ako mula {hours}. 🕒",
              "Nandito ako sa {hours}, kaya samantalahin mo. ⏰",
              "Hanggang {hours} lang ako online ngayon. ⌛",
              "Oras ng pagsagot ko ngayon: {hours}. 📆",
              "Online ako hanggang {hours} — sulitin mo na. ⏱️"
            ],
            "slots": [
              "Natitirang slots: {slots}. 🎟️",
              "May {slots} na lang ang bakante para ngayon. 📉",
              "{slots} slots na lang, first come first served. 🏁",
              "Tumatanggap pa ako ng {slots} order ngayong araw. 📦",
              "{slots} na lang ang kaya kong tanggapin ngayon. 🧮"
            ],
            "promise": [
              "Sasagutin ko lahat ng message, isa-isa lang. 💬",
              "Hindi ko iiwan ang chat mo nang walang sagot. 🤝",
              "Fast reply, walang paasa. ⚡",
              "Kung may tanong ka, ngayon ang tamang oras. ❓",
              "Pwede mo rin akong tanungin kahit hindi pa order. 😊",
              "Walang seen zone ngayon, promise. 👀"
            ],
            "thanks": [
              "Salamat sa paghihintay, {mentions}! 🙏",
              "Andito na ako, {mentions} — sagot ko na ang chat mo. 💌",
              "Pasensya sa delay, {mentions}. 🫶",
              "Pinapaalam ko sa iyo, {mentions}, online na ako. 📣"
            ],
            "cta": [
              "Mag-message ka na habang andito pa ako. 💌",
              "Chat mo na ako, bilis lang tayo. ⚡",
              "DM mo ako para sa price list at availability. 📲",
              "Comment ka lang ng ME at sasagutin kita. ✍️",
              "Tara, ayusin na natin ang order mo. 🛒",
              "Habang bukas pa, samantalahin mo na. 🔔"
            ]
          }
        },
        "tagalog": {
          "short": [
            [
              "hook",
              "core",
              "cta"
            ],
            [
              "core",
              "slots",
              "cta"
            ],
            [
              "hook",
              "core",
              "slots"
            ],
            [
              "core",
              "hours",
              "cta"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "hours",
              "slots",
              "promise",
              "cta"
            ],
            [
              "hook",
              "core",
              "slots",
              "promise",
              "thanks",
              "cta"
            ],
            [
              "core",
              "hours",
              "promise",
              "slots",
              "cta"
            ],
            [
              "hook",
              "core",
              "promise",
              "hours",
              "slots",
              "cta"
            ]
          ],
          "pools": {
            "hook": [
              "🟢 BUKAS NA AKO! 🟢",
              "Gising na ako, bukas na ang tindahan. ☕",
              "Narito na ako at nakaabang. 💻",
              "Bukas kami ngayong araw! 🔓",
              "Tingnan ninyo ang inyong mensahe, sasagot na ako. 💬",
              "Nasa harap na ako ng aking kompyuter. ⌨️",
              "Bukas na muli ako para sa inyo. 🟢"
            ],
            "core": [
              "Bukas na ako ngayon at tumatanggap ng mga order. ✅",
              "Aktibo na ang {brand} — maaari na kayong mag-mensahe. 📲",
              "Narito na ako at bukas para sa {item}. 🛒",
              "Bukas na kami, mabilis ang sagot ko ngayon. ⚡",
              "Nakaabang na akong sumagot sa lahat ng katanungan. 🙋",
              "Nag-bukas ako para sa inyo, samantalahin natin. 😄",
              "Bukas na ang mga order — sasagutin ko lahat ngayon. ✅"
            ],
            "hours": [
              "Bukas ako mula {hours}. 🕒",
              "Narito ako sa {hours}, samantalahin ninyo. ⏰",
              "Hanggang {hours} lamang ako bukas ngayon. ⌛",
              "Oras ng aking pagsagot ngayon: {hours}. 📆"
            ],
            "slots": [
              "Natitirang puwesto: {slots}. 🎟️",
              "May {slots} na lamang na bakante para ngayon. 📉",
              "{slots} puwesto na lamang, unang dumating unang pagsisilbihan. 🏁",
              "Tumatanggap pa ako ng {slots} order ngayong araw. 📦"
            ],
            "promise": [
              "Sasagutin ko ang lahat ng mensahe, isa-isa. 💬",
              "Hindi ko iiwan ang inyong mensahe nang walang sagot. 🤝",
              "Mabilis ang sagot, walang pangakong hindi matutupad. ⚡",
              "Kung may katanungan kayo, ngayon ang tamang oras. ❓",
              "Maaari rin kayong magtanong kahit hindi pa order. 😊"
            ],
            "thanks": [
              "Salamat sa paghihintay, {mentions}! 🙏",
              "Narito na ako, {mentions} — sasagutin ko na ang inyong mensahe. 💌",
              "Paumanhin sa pagkaantala, {mentions}. 🫶",
              "Ipinapaalam ko sa inyo, {mentions}, bukas na ako. 📣"
            ],
            "cta": [
              "Mag-mensahe na kayo habang narito pa ako. 💌",
              "Mensahe lamang, bilisan natin. ⚡",
              "Padalhan ako ng mensahe para sa talaan ng halaga. 📲",
              "Magkomento lamang ng AKO at sasagutin ko kayo. ✍️",
              "Halina, ayusin na natin ang inyong order. 🛒"
            ]
          }
        },
        "english": {
          "short": [
            [
              "hook",
              "core",
              "cta"
            ],
            [
              "core",
              "slots",
              "cta"
            ],
            [
              "hook",
              "core",
              "slots"
            ],
            [
              "core",
              "hours",
              "cta"
            ]
          ],
          "long": [
            [
              "hook",
              "core",
              "hours",
              "slots",
              "promise",
              "cta"
            ],
            [
              "hook",
              "core",
              "slots",
              "promise",
              "thanks",
              "cta"
            ],
            [
              "core",
              "hours",
              "promise",
              "slots",
              "cta"
            ],
            [
              "hook",
              "core",
              "promise",
              "hours",
              "slots",
              "cta"
            ]
          ],
          "pools": {
            "hook": [
              "🟢 I AM ONLINE! 🟢",
              "The dev is awake, the shop is open. ☕",
              "I am here and ready. 💻",
              "We are open today! 🔓",
              "Check your inbox, I am answering now. 💬",
              "At my laptop — let us get to work. ⌨️",
              "Back online! 🟢",
              "Watching the inbox again. 📬"
            ],
            "core": [
              "I am online now and taking orders. ✅",
              "{brand} is active — you can message me. 📲",
              "I am here and available for the {item}. 🛒",
              "We are open, and my replies are quick right now. ⚡",
              "Ready to answer every inquiry. 🙋",
              "I came online for you, so let us make it count. 😄",
              "Orders are open — I am answering every message today. ✅"
            ],
            "hours": [
              "I am available from {hours}. 🕒",
              "I am here during {hours}, so take the chance. ⏰",
              "Online only until {hours} today. ⌛",
              "My reply hours today: {hours}. 📆"
            ],
            "slots": [
              "Slots left: {slots}. 🎟️",
              "Only {slots} openings for today. 📉",
              "{slots} slots left, first come first served. 🏁",
              "I can still take {slots} orders today. 📦"
            ],
            "promise": [
              "I will answer every message, one by one. 💬",
              "I will not leave your chat unanswered. 🤝",
              "Fast replies, no empty promises. ⚡",
              "If you have questions, now is the time. ❓",
              "You can ask me anything, even before ordering. 😊",
              "No leaving you on seen today. 👀"
            ],
            "thanks": [
              "Thank you for waiting, {mentions}! 🙏",
              "I am here now, {mentions} — answering your chat. 💌",
              "Sorry for the delay, {mentions}. 🫶",
              "Letting you know, {mentions}, I am online. 📣"
            ],
            "cta": [
              "Message me while I am still here. 💌",
              "Chat me now, let us make it quick. ⚡",
              "DM me for the price list and availability. 📲",
              "Comment ME and I will get back to you. ✍️",
              "Come on, let us sort out your order. 🛒",
              "Take the chance while I am still open. 🔔"
            ]
          }
        }
      }
    },
    "EMOJI": {
      "chill": {
        "strip": false,
        "flourish": [
          ""
        ]
      },
      "hype": {
        "strip": false,
        "flourish": [
          "🔥🔥🔥",
          "⚡⚡",
          "💥💥",
          "🚀🚀",
          "‼️",
          "🥳🎊"
        ]
      },
      "pro": {
        "strip": true,
        "flourish": [
          ""
        ]
      }
    },
    "HASHTAGS": {
      "feedback": [
        "#LegitSeller",
        "#CustomerFeedback",
        "#SatisfiedCustomer",
        "#TrustedSeller",
        "#OnlineShopPH",
        "#FeedbackFriday",
        "#RealFeedback",
        "#ThankYouForTrusting"
      ],
      "maintenance": [
        "#MaintenanceNotice",
        "#ScheduledMaintenance",
        "#SystemUpdate",
        "#Announcement",
        "#ThankYouForUnderstanding",
        "#BackSoon"
      ],
      "update": [
        "#NewUpdate",
        "#WhatsNew",
        "#Improved",
        "#NewFeature",
        "#DevUpdate",
        "#Announcement",
        "#LevelUp"
      ],
      "online": [
        "#OpenForOrders",
        "#OnlineNow",
        "#AcceptingOrders",
        "#DMtoOrder",
        "#LimitedSlots",
        "#FastReply",
        "#OnlineShopPH"
      ]
    },
    "BADGES": {
      "taglish": {
        "feedback": "CLIENT FEEDBACK",
        "maintenance": "MAINTENANCE",
        "update": "NEW UPDATE",
        "online": "ONLINE NOW"
      },
      "tagalog": {
        "feedback": "PUNA NG MAMIMILI",
        "maintenance": "PAGKUKUMPUNI",
        "update": "BAGONG PAGBABAGO",
        "online": "BUKAS NGAYON"
      },
      "english": {
        "feedback": "CLIENT FEEDBACK",
        "maintenance": "MAINTENANCE",
        "update": "NEW UPDATE",
        "online": "ONLINE NOW"
      }
    },
    "CONNECTORS": {
      "taglish": "at",
      "tagalog": "at",
      "english": "and"
    },
    "FOOTER_LABELS": {
      "taglish": {
        "inquiries": "📩 For inquiries, message lang po:",
        "reseller": "🤝 Reseller slots available — sabihin lang kung interesado:",
        "payment": "💳 Payment options:",
        "hours": "🕒 Open hours:"
      },
      "tagalog": {
        "inquiries": "📩 Para sa katanungan, mag-mensahe lamang:",
        "reseller": "🤝 May bakante para sa mga maninda — sabihin lamang kung interesado:",
        "payment": "💳 Mga paraan ng bayad:",
        "hours": "🕒 Oras ng pagbubukas:"
      },
      "english": {
        "inquiries": "📩 For inquiries, just message:",
        "reseller": "🤝 Reseller slots available — let me know if interested:",
        "payment": "💳 Payment options:",
        "hours": "🕒 Open hours:"
      }
    },
    "DEFAULTS": {
      "taglish": {
        "brand": "shop namin",
        "item": "mga items namin",
        "client": "isa sa mga customer namin",
        "window": "mamaya",
        "reason": "system improvement",
        "whatsnew": "maraming improvements",
        "hours": "buong araw",
        "slots": "limitadong"
      },
      "tagalog": {
        "brand": "aming tindahan",
        "item": "aming mga paninda",
        "client": "isa sa aming mamimili",
        "window": "mamaya",
        "reason": "pagpapabuti ng sistema",
        "whatsnew": "maraming pagpapabuti",
        "hours": "buong araw",
        "slots": "kakaunting"
      },
      "english": {
        "brand": "our shop",
        "item": "our items",
        "client": "one of our customers",
        "window": "later today",
        "reason": "system improvements",
        "whatsnew": "several improvements",
        "hours": "all day",
        "slots": "a few"
      }
    },
    "TYPES": [
      "feedback",
      "maintenance",
      "update",
      "online"
    ],
    "LANGS": [
      "taglish",
      "tagalog",
      "english"
    ],
    "TONES": [
      "chill",
      "hype",
      "pro"
    ],
    "LENGTHS": [
      "short",
      "long"
    ]
  };

  if (typeof module === "object" && module.exports) {
    module.exports = DATA;
  } else {
    global.GenHup = global.GenHup || {};
    global.GenHup.templates = DATA;
  }
})(typeof window !== "undefined" ? window : globalThis);
