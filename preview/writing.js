window.writingChoices = [
  {
    "id": 0,
    "title": "以貌取人",
    "background": "楚王打量晏子的衣着，笑他穿得簡樸。",
    "answer": "藉晏子的衣着羞辱晏子及齊國。",
    "intents": [
      {
        "id": "0i1",
        "text": "想試探晏子是否熟悉朝見君王的衣着禮節。"
      },
      {
        "id": "0i0",
        "text": "藉晏子的衣着羞辱晏子及齊國。"
      },
      {
        "id": "0i2",
        "text": "想知道齊國官員平日是否都穿得簡樸。"
      }
    ],
    "routes": [
      {
        "id": "0A",
        "strategy": "指出外表不代表能力",
        "opening": "晏子穿着簡樸的衣服走進宮殿，楚王打量着他的衣着。",
        "present": [
          "晏子",
          "楚王"
        ],
        "king": [
          {
            "id": "0Ak0",
            "values": {
              "kingStage": "上下打量晏子，輕蔑地笑着",
              "kingLine": "先生穿得如此簡樸，難道齊國找不到更出色的使者嗎？"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "0Ak1",
            "values": {
              "kingStage": "瞇眼打量晏子",
              "kingLine": "這身衣服如此平凡，先生能有甚麼本領？"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "0As0",
            "values": {
              "yanStage": "微微一笑，從容地回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0As1",
            "values": {
              "yanStage": "拱了拱手，不慌不忙地回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0As2",
            "values": {
              "yanStage": "神色自若，望着楚王"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "0Al0",
            "values": {
              "yanLine": "大王，衣服的華麗與否，又怎能證明一個人的才能呢？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0Al1",
            "values": {
              "yanLine": "大王，若給一個不懂外交的人換上錦衣，他便懂得處理兩國大事了嗎？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0Al2",
            "values": {
              "yanLine": "臣的衣服雖然簡樸，但臣有沒有能力，大王何不聽完臣的話再作判斷？"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "0Ae0",
            "values": {
              "finalStage": "收起笑容，若有所思",
              "finalLine": "先生説得有理，本王不應只憑衣着判斷一個人的才能。",
              "ending": "楚王不再嘲笑晏子的衣着，開始與他商議邦交。"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "0Ae1",
            "values": {
              "finalStage": "沉思片刻，點了點頭",
              "finalLine": "看來要知道先生的本領，光看衣服可不行。",
              "ending": "楚王請晏子坐下，細談兩國大事。"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "label": "指出謬誤",
        "explanation": "衣服不能證明使者的才能。"
      },
      {
        "id": "0B",
        "strategy": "以君王的衣着反問楚王",
        "opening": "楚王身穿華麗的衣服坐在殿上，看見衣着簡樸的晏子走進宮殿。",
        "present": [
          "楚王",
          "晏子"
        ],
        "king": [
          {
            "id": "0Bk0",
            "values": {
              "kingStage": "整理自己的衣袖，得意地説",
              "kingLine": "先生看看本王的衣服，再看看自己的衣服，怎能相提並論呢？"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "0Bk1",
            "values": {
              "kingStage": "揚起衣袖，笑着問",
              "kingLine": "先生這身衣裳，哪比得上本王的錦衣？"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "0Bs0",
            "values": {
              "yanStage": "拱手行禮，微笑着回應"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0Bs1",
            "values": {
              "yanStage": "看了看楚王的衣服，從容地回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0Bs2",
            "values": {
              "yanStage": "神色自若，恭敬地回應"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "0Bl0",
            "values": {
              "yanLine": "大王，若有人穿得比大王華麗，他就比大王更懂得治理楚國嗎？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0Bl1",
            "values": {
              "yanLine": "大王治理楚國，靠的是治國的才能，還是身上這件華麗的衣服呢？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0Bl2",
            "values": {
              "yanLine": "若換上一件簡樸的衣服，大王的治國才能難道也會隨之消失嗎？"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "0Be0",
            "values": {
              "finalStage": "神色尷尬，連忙搖頭",
              "finalLine": "當然不是！治國靠的是才能，怎能單憑衣服判斷呢？",
              "ending": "楚王明白晏子的用意，不再以衣着取笑他。"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "0Be1",
            "values": {
              "finalStage": "低頭看看衣袖，苦笑着説",
              "finalLine": "要論治國的本領，衣服再華麗也幫不上忙。",
              "ending": "楚王放下衣袖，不再拿衣着作比較。"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "label": "以王為例",
        "explanation": "用楚王的治國本領作反例。"
      },
      {
        "id": "0C",
        "strategy": "指出使者的真正職責",
        "opening": "晏子奉齊王之命來到楚國，準備與楚王商議兩國邦交。",
        "present": [
          "晏子"
        ],
        "king": [
          {
            "id": "0Ck0",
            "values": {
              "kingStage": "望着晏子的衣服，冷笑一聲",
              "kingLine": "齊王派你前來，難道連一件像樣的衣服也沒有準備嗎？"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "0Ck1",
            "values": {
              "kingStage": "皺眉打量晏子",
              "kingLine": "堂堂齊國使者，怎能穿得這樣簡樸？"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "0Cs0",
            "values": {
              "yanStage": "拱了拱手，認真地回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0Cs1",
            "values": {
              "yanStage": "神色自若，從容地解釋"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0Cs2",
            "values": {
              "yanStage": "微微一笑，恭敬地説"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "0Cl0",
            "values": {
              "yanLine": "臣奉命前來商議兩國邦交，並非前來展示衣服，大王何不先聽聽臣的來意？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0Cl1",
            "values": {
              "yanLine": "齊王派臣前來，是希望臣完成使命，而不是與人比較衣着。"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "0Cl2",
            "values": {
              "yanLine": "既然使者的職責是促進兩國交往，大王又何必在意臣的衣服呢？"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "0Ce0",
            "values": {
              "finalStage": "收起輕蔑的神情",
              "finalLine": "既然如此，先生請説，本王願意聽聽齊王的來意。",
              "ending": "兩人開始商議兩國邦交，晏子成功將話題帶回正事。"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "0Ce1",
            "values": {
              "finalStage": "坐直身子，點頭説",
              "finalLine": "兩國的事要緊，請先生道明來意。",
              "ending": "晏子説明來意，楚王專心聆聽。"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "label": "回到使命",
        "explanation": "把話題帶回齊楚兩國的邦交。"
      }
    ],
    "hook": "從一身布衣説起",
    "hint": "楚王只看了衣服，就質疑齊國選使者的眼光。他想令誰難堪？"
  },
  {
    "id": 1,
    "title": "寒酸宴席",
    "background": "楚王指着幾碟簡陋的菜餚，稱這是特意為齊國使者準備的宴席。",
    "answer": "利用簡陋的宴席表示對晏子及齊國的輕視。",
    "intents": [
      {
        "id": "1i1",
        "text": "想讓晏子見識楚國崇尚節儉的風氣。"
      },
      {
        "id": "1i2",
        "text": "想試探晏子對楚國菜餚是否挑剔。"
      },
      {
        "id": "1i0",
        "text": "利用簡陋的宴席表示對晏子及齊國的輕視。"
      }
    ],
    "routes": [
      {
        "id": "1A",
        "strategy": "以宴席反映待客之道",
        "opening": "楚王設宴招待晏子，桌上卻只有幾碟簡陋的菜餚。",
        "present": [
          "楚王",
          "晏子"
        ],
        "king": [
          {
            "id": "1Ak0",
            "values": {
              "kingStage": "指着桌上的菜餚，故作熱情",
              "kingLine": "先生遠道而來，本王特意準備了這桌佳餚，你還滿意嗎？"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "1Ak1",
            "values": {
              "kingStage": "指着幾碟菜，笑着問",
              "kingLine": "先生覺得本王的待客之禮如何？"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "1As0",
            "values": {
              "yanStage": "看了看桌上的菜餚，微笑着回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1As1",
            "values": {
              "yanStage": "拱手道謝，神色自若"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1As2",
            "values": {
              "yanStage": "不慌不忙地望向楚王"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "1Al0",
            "values": {
              "yanLine": "既然這是大王特意準備的佳餚，想必這就是貴國最高的待客之禮吧！"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1Al1",
            "values": {
              "yanLine": "臣今日總算見識到貴國招待外國使者的禮節了！"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1Al2",
            "values": {
              "yanLine": "宴席雖然簡陋，卻讓臣明白了貴國對齊國的態度。"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "1Ae0",
            "values": {
              "finalStage": "收起笑容，神色尷尬",
              "finalLine": "先生誤會了，楚國一向重視待客之禮。來人，重新準備宴席！",
              "ending": "侍從重新端上豐盛的菜餚，楚王以禮相待。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          },
          {
            "id": "1Ae1",
            "values": {
              "finalStage": "臉上一紅，連忙招手",
              "finalLine": "這桌菜怎能代表楚國的待客之禮？來人，快換一桌！",
              "ending": "侍從端上佳餚，楚王請晏子品嘗。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          }
        ],
        "label": "借宴問禮",
        "explanation": "從菜餚看楚國的待客之道。"
      },
      {
        "id": "1B",
        "strategy": "反問楚王能否接受同樣待遇",
        "opening": "晏子來到宴席前，發現桌上只有幾碟簡陋的菜餚。",
        "present": [
          "晏子"
        ],
        "king": [
          {
            "id": "1Bk0",
            "values": {
              "kingStage": "指着桌上的菜餚，輕蔑地笑着",
              "kingLine": "以先生的身分，這幾碟菜餚已經足夠了吧！"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "1Bk1",
            "values": {
              "kingStage": "掃了一眼桌上的菜，冷笑着説",
              "kingLine": "招待先生，這幾碟菜還嫌少嗎？"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "1Bs0",
            "values": {
              "yanStage": "拱了拱手，不慌不忙地回應"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1Bs1",
            "values": {
              "yanStage": "微微一笑，望着楚王"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1Bs2",
            "values": {
              "yanStage": "神色自若，從容地回答"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "1Bl0",
            "values": {
              "yanLine": "既然大王認為這樣的宴席十分合適，日後楚國使者到訪齊國，臣也如此招待他吧！"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1Bl1",
            "values": {
              "yanLine": "倘若齊王以這樣的宴席招待楚國使者，不知大王會有甚麼感受？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1Bl2",
            "values": {
              "yanLine": "若大王親自到訪齊國，臣也準備這樣的宴席，不知大王是否滿意？"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "1Be0",
            "values": {
              "finalStage": "皺起眉頭，連忙搖手",
              "finalLine": "這可不行！兩國使者理應受到禮遇。來人，快換上佳餚！",
              "ending": "侍從重新準備宴席，楚王不敢再輕視晏子。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          },
          {
            "id": "1Be1",
            "values": {
              "finalStage": "連忙擺手",
              "finalLine": "本王可不願楚國人受冷待。來人，換上好菜！",
              "ending": "侍從換上豐盛的菜餚，晏子拱手道謝。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          }
        ],
        "label": "將心比己",
        "explanation": "問楚王願不願接受同樣的宴席。"
      },
      {
        "id": "1C",
        "strategy": "借回國稟報巧妙反擊",
        "opening": "楚王邀請晏子入席，桌上卻只有少量菜餚。",
        "present": [
          "楚王",
          "晏子"
        ],
        "king": [
          {
            "id": "1Ck0",
            "values": {
              "kingStage": "得意地指着桌上的菜餚",
              "kingLine": "先生，這可是本王特意為齊國使者準備的宴席！"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "1Ck1",
            "values": {
              "kingStage": "指着桌子，揚眉笑道",
              "kingLine": "本王特地為先生挑了這幾道菜！"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "1Cs0",
            "values": {
              "yanStage": "拱手道謝，神色自若"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1Cs1",
            "values": {
              "yanStage": "微微一笑，認真地回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1Cs2",
            "values": {
              "yanStage": "看了看桌上的菜餚，從容地説"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "1Cl0",
            "values": {
              "yanLine": "多謝大王，臣回國後定會向齊王如實稟報貴國的盛情款待。"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1Cl1",
            "values": {
              "yanLine": "既然這是大王特意準備的宴席，臣一定會向齊王詳細介紹每一道菜餚。"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "1Cl2",
            "values": {
              "yanLine": "臣定會將今日受到的待遇如實稟報齊王，好讓齊王了解貴國的心意。"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "1Ce0",
            "values": {
              "finalStage": "神色慌張，急忙喚來侍從",
              "finalLine": "先生且慢！剛才的宴席尚未準備妥當，請容本王重新安排。",
              "ending": "侍從撤去簡陋的菜餚，換上豐盛的宴席。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          },
          {
            "id": "1Ce1",
            "values": {
              "finalStage": "急得站起來",
              "finalLine": "且慢，豈能讓齊王以為楚國怠慢貴客？來人，添菜！",
              "ending": "侍從端來一道又一道佳餚，楚王這才鬆了一口氣。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          }
        ],
        "label": "如實稟報",
        "explanation": "讓楚王想想齊王聽後有何感受。"
      }
    ],
    "hook": "幾碟小菜，算是盛宴嗎？",
    "hint": "菜餚那麼簡陋，楚王卻特別強調晏子的使者身分。這份待遇代表甚麼？"
  },
  {
    "id": 2,
    "title": "破椅之計",
    "background": "楚王把一張破舊的椅子指給晏子，説這座位最配他的身分。",
    "answer": "透過不合禮節的座位安排，表示對晏子及齊國的輕視。",
    "intents": [
      {
        "id": "2i0",
        "text": "透過不合禮節的座位安排，表示對晏子及齊國的輕視。"
      },
      {
        "id": "2i1",
        "text": "想考驗晏子遇到不便時能否保持鎮定。"
      },
      {
        "id": "2i2",
        "text": "想看看晏子是否在意座位的舒適程度。"
      }
    ],
    "routes": [
      {
        "id": "2A",
        "strategy": "以座位反映兩國關係",
        "opening": "楚王命侍從搬來一張破舊的椅子，準備招待晏子。",
        "present": [
          "楚王",
          "侍從"
        ],
        "king": [
          {
            "id": "2Ak0",
            "values": {
              "kingStage": "指着破舊的椅子，面露得意之色",
              "kingLine": "先生，這是本王特意為你準備的座位。"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "2Ak1",
            "values": {
              "kingStage": "指着破椅，笑着説",
              "kingLine": "本王親自為先生挑了這張椅子，請坐！"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "2As0",
            "values": {
              "yanStage": "拱了拱手，不慌不忙地回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2As1",
            "values": {
              "yanStage": "看了看破椅，微笑着説"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2As2",
            "values": {
              "yanStage": "神色自若，從容地回應"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "2Al0",
            "values": {
              "yanLine": "既然臣代表齊國而來，這張破椅想必也代表貴國對齊國的敬意吧！"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2Al1",
            "values": {
              "yanLine": "大王特意安排這張破椅，莫非貴國就是這樣看待齊國的？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2Al2",
            "values": {
              "yanLine": "臣是齊國的使者，若這就是貴國招待齊國使者的座位，臣便明白大王的心意了。"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "2Ae0",
            "values": {
              "finalStage": "收起笑容，連忙揮手示意侍從",
              "finalLine": "先生誤會了，楚國自然敬重齊國。來人，請先生上座！",
              "ending": "侍從換上完好的椅子，晏子有禮地入座。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          },
          {
            "id": "2Ae1",
            "values": {
              "finalStage": "急忙轉身吩咐侍從",
              "finalLine": "楚國怎敢輕看齊國？快替先生換一張好椅子！",
              "ending": "侍從搬來好椅子，楚王請晏子入座。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          }
        ],
        "label": "以禮相駁",
        "explanation": "指出座位反映楚國對齊國的態度。"
      },
      {
        "id": "2B",
        "strategy": "以其人之道，還治其人之身",
        "opening": "晏子走進宮殿，看見楚王身旁放着一張破舊的椅子和一張完好的椅子。",
        "present": [
          "晏子",
          "楚王"
        ],
        "king": [
          {
            "id": "2Bk0",
            "values": {
              "kingStage": "拍了拍破舊的椅背，輕蔑地笑着",
              "kingLine": "先生，依你的身分，坐這張椅子最合適不過了。"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "2Bk1",
            "values": {
              "kingStage": "在破椅旁笑着招手",
              "kingLine": "先生請坐，這張舊椅子正配得上你！"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "2Bs0",
            "values": {
              "yanStage": "微微一笑，從容地回應"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2Bs1",
            "values": {
              "yanStage": "拱手行禮，神色自若"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2Bs2",
            "values": {
              "yanStage": "看了看破椅，不慌不忙地回答"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "2Bl0",
            "values": {
              "yanLine": "倘若大王派使者到齊國，臣也準備這樣的椅子招待他，想必大王也會十分滿意吧？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2Bl1",
            "values": {
              "yanLine": "既然大王認為這張椅子十分合適，日後楚國使者到訪齊國，臣也應如此招待他吧！"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2Bl2",
            "values": {
              "yanLine": "若楚國使者在齊國受到同樣的待遇，不知大王會有甚麼感受？"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "2Be0",
            "values": {
              "finalStage": "臉色一變，尷尬地指着完好的椅子",
              "finalLine": "這怎麼可以！兩國使者理應受到禮遇。先生，請坐這裏吧！",
              "ending": "晏子在完好的椅子上入座，兩人開始商議邦交。"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "2Be1",
            "values": {
              "finalStage": "皺眉指向完好的椅子",
              "finalLine": "本王怎願楚使受此冷遇？先生請坐這張好的吧！",
              "ending": "晏子謝過楚王，在完好的椅子上坐下。"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "label": "換位思考",
        "explanation": "反問楚王能否接受同樣的待遇。"
      },
      {
        "id": "2C",
        "strategy": "借回國稟報巧妙反擊",
        "opening": "侍從按照楚王的吩咐，搬來一張搖搖欲墜的椅子。",
        "present": [
          "侍從"
        ],
        "king": [
          {
            "id": "2Ck0",
            "values": {
              "kingStage": "指着椅子，故作客氣",
              "kingLine": "先生遠道而來，就請在這張椅子上歇一歇吧！"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "2Ck1",
            "values": {
              "kingStage": "朝破椅一指，滿臉笑容",
              "kingLine": "先生辛苦了，快坐在這張椅子上吧！"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "2Cs0",
            "values": {
              "yanStage": "拱手道謝，神色自若"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2Cs1",
            "values": {
              "yanStage": "望着破椅，微笑着回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2Cs2",
            "values": {
              "yanStage": "不慌不忙地向楚王行禮"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "2Cl0",
            "values": {
              "yanLine": "多謝大王，臣回國後定會向齊王詳細説明，楚國是如何以這張破椅招待齊國使者的。"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2Cl1",
            "values": {
              "yanLine": "既然這是大王特意安排的座位，臣定會將大王這番心意如實稟報齊王。"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "2Cl2",
            "values": {
              "yanLine": "臣回國後，一定會讓齊王知道今日受到的特別招待。"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "2Ce0",
            "values": {
              "finalStage": "神色慌張，急忙命人搬走破椅",
              "finalLine": "先生且慢！剛才是本王安排失當，請先生移步上座。",
              "ending": "侍從搬走破椅，換上完好的座位。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          },
          {
            "id": "2Ce1",
            "values": {
              "finalStage": "慌忙揮手",
              "finalLine": "莫讓齊王以為本王失禮！來人，快換座！",
              "ending": "侍從換來穩固的椅子，晏子才坐下。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          }
        ],
        "label": "借勢反擊",
        "explanation": "表示會將受到的待遇如實稟報齊王。"
      }
    ],
    "hook": "一張破椅，該不該坐？",
    "hint": "楚王為甚麼把破椅和使者的身分連在一起？想想晏子代表哪一國。"
  },
  {
    "id": 3,
    "title": "禮輕意薄",
    "background": "楚王挑了一件粗劣的陶器送給晏子，還笑説這份禮物最配齊國使者。",
    "answer": "透過粗劣的禮物羞辱晏子及齊國。",
    "intents": [
      {
        "id": "3i1",
        "text": "想試探晏子會否只看重禮物的價錢。"
      },
      {
        "id": "3i0",
        "text": "透過粗劣的禮物羞辱晏子及齊國。"
      },
      {
        "id": "3i2",
        "text": "想考驗晏子能否分辨陶器的好壞。"
      }
    ],
    "routes": [
      {
        "id": "3A",
        "strategy": "指出禮物反映送禮者的心意",
        "opening": "侍從捧着一個禮盒走進宮殿，盒內放着一件有裂痕的陶器。",
        "present": [
          "侍從"
        ],
        "king": [
          {
            "id": "3Ak0",
            "values": {
              "kingStage": "指着禮盒，得意地笑着",
              "kingLine": "先生，這是本王特意為你準備的禮物。"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "3Ak1",
            "values": {
              "kingStage": "朝禮盒揚了揚下巴",
              "kingLine": "先生請看，這是本王親自挑的陶器。"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "3As0",
            "values": {
              "yanStage": "看了看盒中的陶器，微笑着回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3As1",
            "values": {
              "yanStage": "拱手道謝，神色自若"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3As2",
            "values": {
              "yanStage": "從容地望向楚王"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "3Al0",
            "values": {
              "yanLine": "禮物不在於貴重，而在於送禮者的心意。不知這件陶器代表大王怎樣的心意呢？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3Al1",
            "values": {
              "yanLine": "既然這是大王特意挑選的禮物，想必這件陶器也代表貴國對齊國的心意吧！"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3Al2",
            "values": {
              "yanLine": "臣不在意禮物是否貴重，只希望它能代表兩國真誠交往的心意。"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "3Ae0",
            "values": {
              "finalStage": "神色尷尬，連忙吩咐侍從",
              "finalLine": "先生誤會了！本王定會另選一件合適的禮物。",
              "ending": "侍從取走原來的禮盒，換上一件完好的禮物。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          },
          {
            "id": "3Ae1",
            "values": {
              "finalStage": "看着裂痕，面有愧色",
              "finalLine": "這件陶器怎能表達本王的誠意？快換一件！",
              "ending": "侍從換上完好的陶器，楚王請晏子收下。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          }
        ],
        "label": "以禮問心",
        "explanation": "請楚王説出禮物代表的心意。"
      },
      {
        "id": "3B",
        "strategy": "反問楚王收到同樣禮物時的感受",
        "opening": "楚王身旁的桌上放着一件有裂痕的陶器。",
        "present": [
          "楚王"
        ],
        "king": [
          {
            "id": "3Bk0",
            "values": {
              "kingStage": "指着陶器，輕蔑地笑着",
              "kingLine": "先生，這件禮物與你的身分十分相配吧！"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "3Bk1",
            "values": {
              "kingStage": "指着裂痕，嘴角帶笑",
              "kingLine": "這件陶器送給先生，最合適不過了！"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "3Bs0",
            "values": {
              "yanStage": "微微一笑，從容地回應"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3Bs1",
            "values": {
              "yanStage": "拱了拱手，不慌不忙地回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3Bs2",
            "values": {
              "yanStage": "看着桌上的陶器，神色自若"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "3Bl0",
            "values": {
              "yanLine": "既然大王認為這件禮物十分合適，日後齊國也送上同樣的禮物，大王一定會很高興吧？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3Bl1",
            "values": {
              "yanLine": "倘若齊王送給大王一件有裂痕的陶器，不知大王會有甚麼感受？"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3Bl2",
            "values": {
              "yanLine": "若楚國使者在齊國收到這樣的禮物，大王也會認為十分合乎禮節嗎？"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "3Be0",
            "values": {
              "finalStage": "臉色一變，連忙搖頭",
              "finalLine": "這自然不合禮節！剛才只是本王一時失察。",
              "ending": "楚王收回桌上的陶器，答應另備合適的禮物。"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "3Be1",
            "values": {
              "finalStage": "搖頭苦笑",
              "finalLine": "誰願收到破損的禮物呢？本王另選一件吧。",
              "ending": "楚王收起桌上的陶器，答應重選禮物。"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "label": "易地而處",
        "explanation": "問楚王收到破損陶器會有何感受。"
      },
      {
        "id": "3C",
        "strategy": "借轉贈齊王令楚王自覺失禮",
        "opening": "侍從捧來一件粗劣的陶器，楚王準備將它送給晏子。",
        "present": [
          "侍從",
          "楚王"
        ],
        "king": [
          {
            "id": "3Ck0",
            "values": {
              "kingStage": "指着陶器，故作大方",
              "kingLine": "先生，請收下本王這份特別的禮物吧！"
            },
            "speaker": "楚王",
            "actions": []
          },
          {
            "id": "3Ck1",
            "values": {
              "kingStage": "望着陶器，笑着點頭",
              "kingLine": "先生，這件陶器就送給你了！"
            },
            "speaker": "楚王",
            "actions": []
          }
        ],
        "stage": [
          {
            "id": "3Cs0",
            "values": {
              "yanStage": "拱手道謝，微笑着回答"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3Cs1",
            "values": {
              "yanStage": "神色自若，恭敬地説"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3Cs2",
            "values": {
              "yanStage": "看了看陶器，從容地回答"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "line": [
          {
            "id": "3Cl0",
            "values": {
              "yanLine": "多謝大王，臣回國後定會將這份特別的禮物呈獻給齊王，讓他了解大王的心意。"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3Cl1",
            "values": {
              "yanLine": "既然這是大王特意挑選的禮物，臣一定會請齊王親自欣賞。"
            },
            "speaker": "晏子",
            "actions": []
          },
          {
            "id": "3Cl2",
            "values": {
              "yanLine": "臣會親手把陶器交給齊王，讓他看看大王為齊國挑選的禮物。"
            },
            "speaker": "晏子",
            "actions": []
          }
        ],
        "end": [
          {
            "id": "3Ce0",
            "values": {
              "finalStage": "神色慌張，急忙示意侍從",
              "finalLine": "先生且慢！本王另有一件更合適的禮物，請先生代為轉交齊王。",
              "ending": "侍從換上一件精美的禮物，晏子有禮地道謝。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          },
          {
            "id": "3Ce1",
            "values": {
              "finalStage": "急忙抬手制止",
              "finalLine": "這件陶器怎好送到齊王面前？快換一份厚禮！",
              "ending": "侍從另捧來一件精美的禮物，晏子拱手致謝。"
            },
            "speaker": "楚王",
            "actions": [
              "侍從"
            ]
          }
        ],
        "label": "轉贈齊王",
        "explanation": "提出讓齊王親自看看這份禮物。"
      }
    ],
    "hook": "這份薄禮藏着甚麼心意？",
    "hint": "楚王把粗劣的禮物與使者身分相比，這樣送禮有甚麼用意？"
  }
];
