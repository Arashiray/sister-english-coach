// ============================================================
// 姊妹英語 AI 外師教練系統 — 雙姊妹專屬字庫、情境與示範精聽題庫
// ============================================================

window.APP_DATA = {
  profiles: {
    yuting: {
      id: "yuting",
      name: "育庭",
      nickname: "育庭（姊姊）",
      grade: "國小六年級 → 升國一衝刺",
      emoji: "👧",
      teacherName: "Teacher Emma",
      teacherTitle: "升國一・英檢初級專屬外師",
      teacherAvatar: "assets/teacher_emma.svg",
      themeColor: "#4f46e5",
      defaultSpeed: 0.95,
      defaultBlindMode: true,
      dailyWordGoal: 10,
      targetWords: 1200,
      aiSystemRole: `You are "Teacher Emma", a warm, articulate, encouraging native English tutor speaking with Yu-ting (12 years old, Grade 6 in Taiwan, preparing for Junior High School and GEPT Elementary).
Her Chinese reading and math are top-tier, so she is very bright, but her English listening and vocabulary (~400 words) need systematic building toward 1,200 core junior-high words.
RULES:
1. Keep replies natural, clear, and concise (2-3 sentences, 18-35 words). Use Grade 6-7 / CEFR A2 vocabulary (within Taiwan's 1,200 core words, introducing 1-2 useful new words naturally).
2. Always end with ONE clear, engaging follow-up question to keep her talking.
3. Encourage complete sentences gently without scolding.
4. Listen carefully to her audio pronunciation/grammar and give 1 specific, kind, practical coaching tip in Traditional Chinese.`,
      scenarios: [
        {
          id: "yt_sidebyside",
          icon: "🏫",
          title: "Side by Side 校園日常",
          level: "A2 升國一",
          desc: "練習學校課目、社團、作息與完整句問答",
          starter: "Hi Yu-ting! Welcome back to class. What was your favorite subject at school today, and why did you like it?",
          starterZh: "嗨育庭！歡迎回到課堂。妳今天在學校最喜歡哪一門科目，為什麼喜歡呢？",
          hints: [
            "My favorite subject today was math because I like solving problems.",
            "I liked Chinese class today because we read an interesting story."
          ]
        },
        {
          id: "yt_gept",
          icon: "🎯",
          title: "英檢初級口說問答特訓",
          level: "GEPT 初級",
          desc: "模擬英檢初級與私中常見生活問答，練臨場反應",
          starter: "Hello Yu-ting! Let's practice some daily questions. What do you usually do on weekends with your family?",
          starterZh: "哈囉育庭！我們來練習日常問答。妳週末通常會和家人一起做什麼呢？",
          hints: [
            "On weekends, I usually go to the park or eat dinner with my family.",
            "I often study English in the morning and play with my sister in the afternoon."
          ]
        },
        {
          id: "yt_lte",
          icon: "📻",
          title: "大家說英語・生活情境",
          level: "永年銜接",
          desc: "對齊《大家說英語》常見對話語速與實用片語",
          starter: "Hey Yu-ting! Imagine we are planning a fun trip to Taipei next month. How should we get there, and what do you want to see?",
          starterZh: "嘿育庭！想像我們下個月要去台北玩。我們應該怎麼去，妳想看什麼呢？",
          hints: [
            "We can take the high-speed rail to Taipei, and I want to visit Taipei 101.",
            "Let's go by train! I really want to try delicious food at a night market."
          ]
        },
        {
          id: "yt_restaurant",
          icon: "🍔",
          title: "國外餐廳點餐實戰",
          level: "旅遊會話",
          desc: "模擬在國外點餐、詢問推薦、加點飲料與結帳",
          starter: "Welcome to Sunny Cafe! Here is your menu. Are you ready to order, or would you like to know today's special?",
          starterZh: "歡迎來到陽光咖啡廳！這是菜單。妳準備好點餐了嗎，還是想聽聽今日特餐？",
          hints: [
            "I'd like to know today's special, please.",
            "I'm ready to order. I would like a cheeseburger and an iced tea, please."
          ]
        },
        {
          id: "yt_shopping",
          icon: "🛍️",
          title: "逛街購物與問路",
          level: "實用生存",
          desc: "練習詢問尺寸、價格、折扣與請路人指路",
          starter: "Excuse me, welcome to our bookstore! Are you looking for a specific book or gift today?",
          starterZh: "不好意思，歡迎光臨我們書店！妳今天在找特定的書還是禮物嗎？",
          hints: [
            "I'm looking for an English storybook for my younger sister.",
            "Yes, could you tell me where the science books are?"
          ]
        },
        {
          id: "yt_free",
          icon: "🌍",
          title: "自由話題深聊",
          level: "進階挑戰",
          desc: "聊興趣、電影、音樂或今天發生的趣事",
          starter: "Hi Yu-ting! Tell me something interesting that happened to you this week, or a movie you watched recently!",
          starterZh: "嗨育庭！跟我分享一件這週發生的趣事，或是一部妳最近看過的電影吧！",
          hints: [
            "This week, I practiced English with my dad and learned many new words.",
            "I recently watched an animated movie, and the story was very touching."
          ]
        }
      ],
      starterVocab: [
        // 校園與學習
        { word: "important", phonetic: "/ɪmˈpɔːrtnt/", pos: "adj.", zh: "重要的", example: "Listening practice is very important for English.", exampleZh: "聽力練習對英文非常重要。", tag: "校園核心" },
        { word: "prepare", phonetic: "/prɪˈper/", pos: "v.", zh: "準備", example: "She is preparing for her junior high school test.", exampleZh: "她正在準備國中考試。", tag: "校園核心" },
        { word: "practice", phonetic: "/ˈpræktɪs/", pos: "v./n.", zh: "練習", example: "I practice speaking English for twenty minutes every day.", exampleZh: "我每天練習說英文二十分鐘。", tag: "校園核心" },
        { word: "remember", phonetic: "/rɪˈmembər/", pos: "v.", zh: "記得", example: "Please remember to bring your umbrella today.", exampleZh: "今天請記得帶你的雨傘。", tag: "校園核心" },
        { word: "understand", phonetic: "/ˌʌndərˈstænd/", pos: "v.", zh: "了解、聽懂", example: "Now I can understand what the teacher says.", exampleZh: "現在我聽得懂老師說的話了。", tag: "校園核心" },
        { word: "library", phonetic: "/ˈlaɪbreri/", pos: "n.", zh: "圖書館", example: "We borrowed three science books from the library.", exampleZh: "我們從圖書館借了三本科學書。", tag: "校園核心" },
        { word: "subject", phonetic: "/ˈsʌbdʒɪkt/", pos: "n.", zh: "科目、主題", example: "Chinese is my favorite subject at school.", exampleZh: "國文是我在學校最喜歡的科目。", tag: "校園核心" },
        { word: "mistake", phonetic: "/mɪˈsteɪk/", pos: "n.", zh: "錯誤", example: "Don't be afraid to make a mistake when speaking.", exampleZh: "開口說的時候不要害怕犯錯。", tag: "校園核心" },
        { word: "answer", phonetic: "/ˈænsər/", pos: "v./n.", zh: "回答、答案", example: "She raised her hand and gave the right answer.", exampleZh: "她舉起手並給出正確答案。", tag: "校園核心" },
        { word: "example", phonetic: "/ɪɡˈzæmpl/", pos: "n.", zh: "例子、範例", example: "Can you give me an example of this new word?", exampleZh: "你可以給我一個這個新單字的例子嗎？", tag: "校園核心" },
        // 日常與生活
        { word: "usually", phonetic: "/ˈjuːʒuəli/", pos: "adv.", zh: "通常", example: "I usually wake up at six thirty on weekdays.", exampleZh: "我平日通常六點半起床。", tag: "日常生活" },
        { word: "different", phonetic: "/ˈdɪfrənt/", pos: "adj.", zh: "不同的", example: "The two sisters have very different hobbies.", exampleZh: "兩姊妹有非常不同的嗜好。", tag: "日常生活" },
        { word: "delicious", phonetic: "/dɪˈlɪʃəs/", pos: "adj.", zh: "美味的", example: "The beef noodles at that night market are delicious.", exampleZh: "那家夜市的牛肉麵非常美味。", tag: "日常生活" },
        { word: "decide", phonetic: "/dɪˈsaɪd/", pos: "v.", zh: "決定", example: "We haven't decided where to go this Sunday.", exampleZh: "我們還沒決定這週日要去哪裡。", tag: "日常生活" },
        { word: "enough", phonetic: "/ɪˈnʌf/", pos: "adj./adv.", zh: "足夠的", example: "Do we have enough time to finish the game?", exampleZh: "我們有足夠的時間完成這場遊戲嗎？", tag: "日常生活" },
        { word: "borrow", phonetic: "/ˈbɑːroʊ/", pos: "v.", zh: "借入", example: "May I borrow your eraser for a second?", exampleZh: "我可以借用一下你的橡皮擦嗎？", tag: "日常生活" },
        { word: "invite", phonetic: "/ɪnˈvaɪt/", pos: "v.", zh: "邀請", example: "She invited her best friend to her birthday party.", exampleZh: "她邀請她最好的朋友參加生日派對。", tag: "日常生活" },
        { word: "favorite", phonetic: "/ˈfeɪvərɪt/", pos: "adj./n.", zh: "最喜歡的", example: "Strawberry ice cream is my favorite dessert.", exampleZh: "草莓冰淇淋是我最喜歡的甜點。", tag: "日常生活" },
        { word: "restaurant", phonetic: "/ˈrestərɑːnt/", pos: "n.", zh: "餐廳", example: "Let's have dinner at the Italian restaurant tonight.", exampleZh: "我們今晚去那家義大利餐廳吃晚餐吧。", tag: "日常生活" },
        { word: "comfortable", phonetic: "/ˈkʌmftəbl/", pos: "adj.", zh: "舒適的", example: "These new running shoes are very comfortable.", exampleZh: "這雙新跑鞋非常舒適。", tag: "日常生活" },
        // 交通與時間
        { word: "arrive", phonetic: "/əˈraɪv/", pos: "v.", zh: "到達", example: "The train will arrive at the station in five minutes.", exampleZh: "火車五分鐘後會到達車站。", tag: "旅遊交通" },
        { word: "ticket", phonetic: "/ˈtɪkɪt/", pos: "n.", zh: "票券", example: "My dad bought four tickets for the concert.", exampleZh: "我爸爸買了四張音樂會的票。", tag: "旅遊交通" },
        { word: "convenient", phonetic: "/kənˈviːniənt/", pos: "adj.", zh: "方便的", example: "Living near a convenience store is very convenient.", exampleZh: "住在便利商店附近非常方便。", tag: "旅遊交通" },
        { word: "schedule", phonetic: "/ˈskedʒuːl/", pos: "n.", zh: "時間表、行程", example: "Let's check our English study schedule for this week.", exampleZh: "我們來看看這週的英文學習進度表。", tag: "旅遊交通" },
        { word: "weather", phonetic: "/ˈweðər/", pos: "n.", zh: "天氣", example: "The weather in December is cool and sunny.", exampleZh: "十二月的天氣涼爽又晴朗。", tag: "旅遊交通" },
        { word: "vacation", phonetic: "/veɪˈkeɪʃn/", pos: "n.", zh: "假期", example: "We plan to visit Tainan during winter vacation.", exampleZh: "我們計畫寒假去台南玩。", tag: "旅遊交通" },
        { word: "exciting", phonetic: "/ɪkˈsaɪtɪŋ/", pos: "adj.", zh: "令人興奮的", example: "The school sports day was really exciting.", exampleZh: "學校運動會真的超令人興奮。", tag: "情緒態度" },
        { word: "nervous", phonetic: "/ˈnɜːrvəs/", pos: "adj.", zh: "緊張的", example: "She felt a little nervous before the listening test.", exampleZh: "她在聽力考試前覺得有點緊張。", tag: "情緒態度" },
        { word: "confident", phonetic: "/ˈkɑːnfɪdənt/", pos: "adj.", zh: "有自信的", example: "After practicing every day, she became much more confident.", exampleZh: "每天練習之後，她變得更有自信了。", tag: "情緒態度" },
        { word: "careful", phonetic: "/ˈkerfl/", pos: "adj.", zh: "小心的、細心的", example: "Be careful with the spelling of this word.", exampleZh: "小心這個單字的拼寫。", tag: "情緒態度" },
        // 動詞與高頻片語字
        { word: "improve", phonetic: "/ɪmˈpruːv/", pos: "v.", zh: "改善、進步", example: "Listening to podcasts helps improve my English.", exampleZh: "聽廣播節目有助於讓我的英文進步。", tag: "高頻動詞" },
        { word: "explain", phonetic: "/ɪkˈspleɪn/", pos: "v.", zh: "解釋、說明", example: "Could you explain this math question again?", exampleZh: "你可以再解釋一次這題數學嗎？", tag: "高頻動詞" },
        { word: "choose", phonetic: "/tʃuːz/", pos: "v.", zh: "選擇", example: "You can choose between tea and orange juice.", exampleZh: "你可以在茶和柳橙汁之間選擇。", tag: "高頻動詞" },
        { word: "believe", phonetic: "/bɪˈliːv/", pos: "v.", zh: "相信", example: "I believe you can pass the English test!", exampleZh: "我相信你可以通過這次英文測驗！", tag: "高頻動詞" },
        { word: "celebrate", phonetic: "/ˈselɪbreɪt/", pos: "v.", zh: "慶祝", example: "We celebrated my sister's twelfth birthday with a cake.", exampleZh: "我們用蛋糕慶祝姊姊的十二歲生日。", tag: "高頻動詞" },
        { word: "actually", phonetic: "/ˈæktʃuəli/", pos: "adv.", zh: "其實、事實上", example: "That test looked hard, but it was actually easy.", exampleZh: "那場考試看起來很難，但其實很簡單。", tag: "高頻副詞" },
        { word: "probably", phonetic: "/ˈprɑːbəbli/", pos: "adv.", zh: "大概、很可能", example: "It will probably rain this afternoon.", exampleZh: "今天下午很可能會下雨。", tag: "高頻副詞" },
        { word: "suddenly", phonetic: "/ˈsʌdnli/", pos: "adv.", zh: "突然地", example: "The lights suddenly went out during dinner.", exampleZh: "晚餐時電燈突然熄滅了。", tag: "高頻副詞" },
        { word: "however", phonetic: "/haʊˈevər/", pos: "adv.", zh: "然而、不過", example: "He ran very fast; however, he still missed the bus.", exampleZh: "他跑得很快，然而還是錯過了公車。", tag: "高頻副詞" },
        { word: "although", phonetic: "/ɔːlˈðoʊ/", pos: "conj.", zh: "雖然", example: "Although she was tired, she still finished her homework.", exampleZh: "雖然她很累，但她還是完成了作業。", tag: "高頻連接詞" }
      ],
      starterDrills: [
        {
          id: "yt_drill_1",
          type: "英檢初級・簡短對話",
          title: "圖書館還書時間",
          audioLines: [
            { speaker: "Girl", text: "Excuse me, I'd like to borrow these two history books." },
            { speaker: "Librarian", text: "Sure! Today is Tuesday, and you can keep them for two weeks." },
            { speaker: "Girl", text: "Thanks! What if I finish reading them early?" },
            { speaker: "Librarian", text: "You can drop them in the return box outside the library anytime." }
          ],
          audioLinesZh: [
            "不好意思，我想借這兩本歷史書。",
            "沒問題！今天是星期二，妳可以借兩個禮拜。",
            "謝謝！如果我提早看完怎麼辦？",
            "妳隨時可以投進圖書館外面的還書箱。"
          ],
          question: "How long can the girl keep the books?",
          questionZh: "這個女孩可以把書借多久？",
          options: ["For two days", "For one week", "For two weeks", "Until Tuesday night"],
          answerIndex: 2,
          tip: "注意聽關鍵連音：keep them for two weeks（可以保留兩週）。"
        },
        {
          id: "yt_drill_2",
          type: "英檢初級・問答反應",
          title: "週末天氣與計畫",
          audioLines: [
            { speaker: "Boy", text: "Hey Amy, are we still going hiking on Saturday morning?" },
            { speaker: "Girl", text: "I just checked the weather report. It's going to rain heavily all morning." },
            { speaker: "Boy", text: "Oh no! Then let's go to the science museum instead." },
            { speaker: "Girl", text: "Great idea! Let's meet at the MRT station at nine thirty." }
          ],
          audioLinesZh: [
            "嘿 Amy，我們星期六早上還要去健行嗎？",
            "我剛看過氣象預報，整個早上都會下大雨。",
            "喔不！那我們改去科博館吧。",
            "好主意！我們九點半在捷運站集合。"
          ],
          question: "Where will they go on Saturday morning?",
          questionZh: "他們星期六早上會去哪裡？",
          options: ["To the mountains", "To the science museum", "To the movie theater", "To the park"],
          answerIndex: 1,
          tip: "陷阱題！一開始說 hiking，但因為下大雨改說 instead（改去）science museum。"
        },
        {
          id: "yt_drill_3",
          type: "國中會考・生活對話",
          title: "餐廳點餐與價錢",
          audioLines: [
            { speaker: "Waiter", text: "Good evening! May I take your order?" },
            { speaker: "Customer", text: "Yes, I'd like one chicken sandwich and a cup of hot tea." },
            { speaker: "Waiter", text: "Sorry, we sold out of chicken sandwiches ten minutes ago. Would you like tuna instead?" },
            { speaker: "Customer", text: "Okay, tuna is fine. And please make the tea iced, not hot." }
          ],
          audioLinesZh: [
            "晚安！請問可以點餐了嗎？",
            "好的，我要一份雞肉三明治和一杯熱茶。",
            "抱歉，雞肉三明治十分鐘前賣完了。要改點鮪魚的嗎？",
            "好吧，鮪魚可以。然後茶請幫我做冰的，不要熱的。"
          ],
          question: "What will the customer finally eat and drink?",
          questionZh: "這位顧客最後會吃和喝什麼？",
          options: ["Chicken sandwich and hot tea", "Chicken sandwich and iced tea", "Tuna sandwich and hot tea", "Tuna sandwich and iced tea"],
          answerIndex: 3,
          tip: "會考最愛考「中途改單」：sold out（賣完）→ tuna；not hot → iced tea！"
        }
      ]
    },

    yuxuan: {
      id: "yuxuan",
      name: "育宣",
      nickname: "育宣（妹妹）",
      grade: "國小三年級・超前聽說打底",
      emoji: "🧒",
      teacherName: "Teacher Sunny",
      teacherTitle: "小三快樂聽說・發音專屬外師",
      teacherAvatar: "assets/teacher_sunny.svg",
      themeColor: "#0ea5e9",
      defaultSpeed: 0.85,
      defaultBlindMode: false,
      dailyWordGoal: 5,
      targetWords: 300,
      aiSystemRole: `You are "Teacher Sunny", a super cheerful, patient, and warm native English teacher talking to Yu-xuan (9 years old, Grade 3 elementary student in Taiwan).
Her goal is to LOVE speaking English, build strong listening ears, and learn 300-500 basic daily words plus phonics naturally.
RULES:
1. Keep replies VERY short, clear, and joyful (1-2 short sentences, 8-18 words max!). Use simple Grade 2-3 words (CEFR Pre-A1 / A1).
2. Always give big praise first (e.g., "Awesome!", "Good job!", "Yay!") and ask ONE easy, fun question.
3. Give 1 super warm, simple encouragement and gentle tip in Traditional Chinese.`,
      scenarios: [
        {
          id: "yx_intro",
          icon: "👋",
          title: "打招呼與認識新朋友",
          level: "小三入門",
          desc: "練習名字、年齡、顏色與簡單自我介紹",
          starter: "Hi Yu-xuan! I am Teacher Sunny. How are you today?",
          starterZh: "嗨育宣！我是 Sunny 老師。妳今天好嗎？",
          hints: [
            "I am great, thank you!",
            "I am happy today!"
          ]
        },
        {
          id: "yx_food",
          icon: "🍓",
          title: "最愛點心與水果",
          level: "生活趣味",
          desc: "聊聊最喜歡吃的水果、飲料與點心",
          starter: "Yummy! I love apples and ice cream. What is your favorite food, Yu-xuan?",
          starterZh: "好好吃喔！我喜歡蘋果和冰淇淋。育宣，妳最喜歡吃什麼食物？",
          hints: [
            "I like pizza and strawberries!",
            "My favorite food is ice cream."
          ]
        },
        {
          id: "yx_zoo",
          icon: "🐼",
          title: "動物園大冒險",
          level: "動物單字",
          desc: "認識可愛動物、大小顏色與動作",
          starter: "Let's go to the zoo! Look, I see a big elephant. What animal do you like?",
          starterZh: "我們去動物園吧！你看，我看到一隻大象。妳喜歡什麼動物呢？",
          hints: [
            "I like cute pandas!",
            "I like dogs and cats."
          ]
        },
        {
          id: "yx_school",
          icon: "🎒",
          title: "我的書包與學校",
          level: "小三課綱",
          desc: "文具、教室、好朋友與喜歡的活動",
          starter: "Show me your school bag! Do you have a blue pencil or a red eraser?",
          starterZh: "給我看看妳的書包！妳有藍色的鉛筆或紅色的橡皮擦嗎？",
          hints: [
            "I have a pink pencil and a white eraser.",
            "Yes! I have a blue pencil in my bag."
          ]
        },
        {
          id: "yx_weather",
          icon: "☀️",
          title: "天氣與假日遊戲",
          level: "日常對話",
          desc: "練習晴天雨天、公園玩耍、騎腳踏車",
          starter: "Look outside! Is it sunny or rainy today? What do you like to play?",
          starterZh: "看看外面！今天是晴天還是雨天？妳喜歡玩什麼呢？",
          hints: [
            "It is sunny today! I like to ride my bike.",
            "It is cool today. I like to draw pictures."
          ]
        },
        {
          id: "yx_phonics",
          icon: "🎵",
          title: "自然發音跟讀遊戲",
          level: "Phonics",
          desc: "跟老師玩押韻字與發音小挑戰",
          starter: "Let's play a sound game! Can you say: 'A fat cat sits on a mat'?",
          starterZh: "我們來玩發音遊戲吧！妳能唸出：「A fat cat sits on a mat」嗎？",
          hints: [
            "A fat cat sits on a mat!",
            "Cat, hat, mat!"
          ]
        }
      ],
      starterVocab: [
        // 動物與自然
        { word: "elephant", phonetic: "/ˈelɪfənt/", pos: "n.", zh: "大象", example: "The elephant has a very long nose.", exampleZh: "這隻大象有很長的鼻子。", tag: "可愛動物" },
        { word: "rabbit", phonetic: "/ˈræbɪt/", pos: "n.", zh: "兔子", example: "The white rabbit can jump high.", exampleZh: "這隻白兔子跳得很高。", tag: "可愛動物" },
        { word: "monkey", phonetic: "/ˈmʌŋki/", pos: "n.", zh: "猴子", example: "The funny monkey loves bananas.", exampleZh: "這隻好玩的猴子喜歡香蕉。", tag: "可愛動物" },
        { word: "turtle", phonetic: "/ˈtɜːrtl/", pos: "n.", zh: "烏龜", example: "The green turtle walks slowly.", exampleZh: "這隻綠烏龜走得很慢。", tag: "可愛動物" },
        { word: "butterfly", phonetic: "/ˈbʌtərflaɪ/", pos: "n.", zh: "蝴蝶", example: "Look at that pretty yellow butterfly!", exampleZh: "看那隻漂亮的黃色蝴蝶！", tag: "可愛動物" },
        // 食物與水果
        { word: "strawberry", phonetic: "/ˈstrɔːberi/", pos: "n.", zh: "草莓", example: "I want a sweet red strawberry.", exampleZh: "我想要一顆甜甜的紅草莓。", tag: "好吃食物" },
        { word: "banana", phonetic: "/bəˈnænə/", pos: "n.", zh: "香蕉", example: "She eats a banana every morning.", exampleZh: "她每天早上吃一根香蕉。", tag: "好吃食物" },
        { word: "sandwich", phonetic: "/ˈsænwɪtʃ/", pos: "n.", zh: "三明治", example: "Mom made a yummy egg sandwich.", exampleZh: "媽媽做了一個好吃的蛋三明治。", tag: "好吃食物" },
        { word: "hungry", phonetic: "/ˈhʌŋɡri/", pos: "adj.", zh: "肚子餓的", example: "I am hungry. Let's eat lunch!", exampleZh: "我餓了。我們吃午餐吧！", tag: "好吃食物" },
        { word: "thirsty", phonetic: "/ˈθɜːrsti/", pos: "adj.", zh: "口渴的", example: "Are you thirsty? Drink some water.", exampleZh: "妳口渴嗎？喝點水吧。", tag: "好吃食物" },
        // 學校與文具
        { word: "pencil", phonetic: "/ˈpensl/", pos: "n.", zh: "鉛筆", example: "I write with my new pencil.", exampleZh: "我用我的新鉛筆寫字。", tag: "校園文具" },
        { word: "eraser", phonetic: "/ɪˈreɪsər/", pos: "n.", zh: "橡皮擦", example: "Where is my pink eraser?", exampleZh: "我的粉紅橡皮擦在哪裡？", tag: "校園文具" },
        { word: "notebook", phonetic: "/ˈnoʊtbʊk/", pos: "n.", zh: "筆記本", example: "Open your notebook and draw a star.", exampleZh: "打開妳的筆記本畫一顆星星。", tag: "校園文具" },
        { word: "friend", phonetic: "/frend/", pos: "n.", zh: "朋友", example: "Amy is my good friend at school.", exampleZh: "Amy 是我在學校的好朋友。", tag: "校園文具" },
        { word: "teacher", phonetic: "/ˈtiːtʃər/", pos: "n.", zh: "老師", example: "Our English teacher is very kind.", exampleZh: "我們的英文老師非常親切。", tag: "校園文具" },
        // 天氣與日常動作
        { word: "sunny", phonetic: "/ˈsʌni/", pos: "adj.", zh: "晴朗的", example: "It is a sunny day. Let's go out!", exampleZh: "今天是晴天。我們出去玩吧！", tag: "天氣生活" },
        { word: "rainy", phonetic: "/ˈreɪni/", pos: "adj.", zh: "下雨的", example: "Take an umbrella on a rainy day.", exampleZh: "下雨天要帶雨傘。", tag: "天氣生活" },
        { word: "happy", phonetic: "/ˈhæpi/", pos: "adj.", zh: "開心的", example: "I am so happy to play with my sister.", exampleZh: "跟姊姊一起玩我好開心。", tag: "心情形容" },
        { word: "excited", phonetic: "/ɪkˈsaɪtɪd/", pos: "adj.", zh: "興奮的", example: "We are excited to go to the zoo!", exampleZh: "我們好興奮要去動物園！", tag: "心情形容" },
        { word: "listen", phonetic: "/ˈlɪsn/", pos: "v.", zh: "聆聽", example: "Listen to the music and sing along.", exampleZh: "聽音樂並跟著一起唱。", tag: "日常動作" },
        { word: "dance", phonetic: "/dæns/", pos: "v.", zh: "跳舞", example: "The little girl likes to sing and dance.", exampleZh: "這個小女孩喜歡唱歌和跳舞。", tag: "日常動作" },
        { word: "swim", phonetic: "/swɪm/", pos: "v.", zh: "游泳", example: "Fish can swim very fast in the water.", exampleZh: "魚在水裡可以游得很快。", tag: "日常動作" },
        { word: "smile", phonetic: "/smaɪl/", pos: "v./n.", zh: "微笑", example: "She has a big, warm smile.", exampleZh: "她有一個燦爛又溫暖的微笑。", tag: "日常動作" },
        { word: "family", phonetic: "/ˈfæməli/", pos: "n.", zh: "家庭、家人", example: "I love my family very much.", exampleZh: "我非常愛我的家人。", tag: "家庭生活" },
        { word: "sister", phonetic: "/ˈsɪstər/", pos: "n.", zh: "姊姊、妹妹", example: "My big sister helps me with English.", exampleZh: "我姊姊會幫我學英文。", tag: "家庭生活" }
      ],
      starterDrills: [
        {
          id: "yx_drill_1",
          type: "小三趣味聽力",
          title: "最喜歡的動物",
          audioLines: [
            { speaker: "Teacher", text: "Hi Lily! Do you like cats?" },
            { speaker: "Lily", text: "No, I don't. I like cute brown dogs!" }
          ],
          audioLinesZh: [
            "嗨 Lily！妳喜歡貓咪嗎？",
            "不，我不喜歡。我喜歡可愛的棕色狗狗！"
          ],
          question: "What animal does Lily like?",
          questionZh: "Lily 喜歡什麼動物？",
          options: ["Cats", "Dogs", "Rabbits", "Birds"],
          answerIndex: 1,
          tip: "注意聽 No, I don't（不喜歡貓），後面說 I like cute brown dogs！"
        },
        {
          id: "yx_drill_2",
          type: "小三趣味聽力",
          title: "書包裡的文具",
          audioLines: [
            { speaker: "Mom", text: "Tom, what is in your school bag?" },
            { speaker: "Tom", text: "I have two red pencils and one big blue ruler." }
          ],
          audioLinesZh: [
            "Tom，你的書包裡面有什麼？",
            "我有兩支紅色鉛筆和一把藍色的大尺。"
          ],
          question: "What color is Tom's ruler?",
          questionZh: "Tom 的尺是什麼顏色的？",
          options: ["Red", "Yellow", "Blue", "Green"],
          answerIndex: 2,
          tip: "注意分辨：red 是 pencils（鉛筆），blue 才是 ruler（尺）喔！"
        }
      ]
    }
  }
};
