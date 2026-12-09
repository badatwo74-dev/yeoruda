/**
 * 여루다 (YEORUDA) 메뉴 카탈로그 및 매장 정보 데이터
 */
window.YEORUDA_DATA = {
  store: {
    name: '여루다',
    englishName: 'YEORUDA',
    address: '제주특별자치도 제주시 용해로 61',
    shortAddress: '제주시 용해로 61번지',
    phone: '064-755-8717',
    shortPhone: '755-8717',
    hours: {
      openHour: 10,
      openMinute: 30,
      breakStartHour: 15,
      breakStartMinute: 0,
      breakEndHour: 17,
      breakEndMinute: 0,
      closeHour: 20,
      closeMinute: 0,
      closedDayOfWeek: 6 // 0=일, 6=토 (매주 토요일 정기휴무)
    },
    naverMapUrl:
      'https://map.naver.com/v5/search/%EC%A0%9C%EC%A3%BC%ED%8A%B9%EB%B3%84%EC%9E%90%EC%B9%98%EB%8F%84%20%EC%A0%9C%EC%A3%BC%EC%8B%9C%20%EC%9A%A9%ED%95%B4%EB%A1%9C%2061',
    kakaoMapUrl:
      'https://map.kakao.com/link/search/%EC%A0%9C%EC%A3%BC%ED%8A%B9%EB%B3%84%EC%9E%90%EC%B9%98%EB%8F%84%20%EC%A0%9C%EC%A3%BC%EC%8B%9C%20%EC%9A%A9%ED%95%B4%EB%A1%9C%2061'
  },

  deliveryApps: {
    baemin: {
      name: '배달의민족',
      color: '#268B87',
      textColor: '#FFFFFF',
      icon: 'delivery_dining',
      searchUrl: 'https://www.baemin.com/',
      message: "배달의민족 앱에서 '여루다'를 검색하시면 바로 주문하실 수 있습니다."
    },
    mukkebi: {
      name: '먹깨비',
      color: '#C8682B',
      textColor: '#FFFFFF',
      icon: 'takeout_dining',
      searchUrl: 'https://www.mukkebi.com/',
      message: "제주 공공배달앱 먹깨비에서 '여루다'를 검색하시면 바로 주문하실 수 있습니다."
    },
    coupang: {
      name: '쿠팡이츠',
      color: '#2C7CA8',
      textColor: '#FFFFFF',
      icon: 'fastfood',
      searchUrl: 'https://www.coupangeats.com/',
      message: "쿠팡이츠 앱에서 '여루다'를 검색하시면 바로 주문하실 수 있습니다."
    }
  },

  categories: [
    {
      id: 'cutlet',
      name: '돈가스류',
      icon: 'lunch_dining',
      subtitle: '100% 수제 조리',
      layout: 'card'
    },
    {
      id: 'noodle',
      name: '면류',
      icon: 'ramen_dining',
      subtitle: '20년 중식 직화',
      notice: '※ 면 메뉴는 밥으로 변경 가능 / 모든 메뉴 곱빼기 가능 (치즈돈가스 제외)',
      layout: 'card'
    },
    {
      id: 'rice',
      name: '덮밥·정식',
      icon: 'rice_bowl',
      subtitle: '든든한 한 상',
      layout: 'card'
    },
    {
      id: 'side',
      name: '추가 메뉴',
      icon: 'tapas',
      subtitle: '함께 곁들이기 좋은 별미',
      layout: 'compact'
    }
  ],

  familyCombos: [
    {
      title: '온 가족 외식 추천',
      description: '바삭한 흑돼지 돈가스와 직화 해물 짬뽕, 고추 잡채돈가스·흑돼지 제육덮밥에 난자완스까지 온 가족이 푸짐하게 즐기는 한 상',
      items: ['cutlet', 'seafood_jjamppong', 'pepper_japchae_cutlet', 'jeyuk', 'nanjawanseu'],
      totalPrice: 45000
    },
    {
      title: '든든한 2인 추천',
      description: '바삭한 흑돼지 돈가스에 매콤한 특제 볶음 짬뽕을 곁들이는 단골 추천 조합',
      items: ['cutlet', 'bokkeum_jjamppong'],
      totalPrice: 30000
    }
  ],

  menus: [
    // 돈가스류
    {
      id: 'cutlet',
      category: 'cutlet',
      title: '흑돼지 돈가스',
      price: 10000,
      priceText: '10,000원',
      badges: [
        { label: '대표', tone: 'accent' },
        { label: '아이·가족 추천', tone: 'warm' }
      ],
      modalBadge: '대표 · 아이 추천',
      familyPick: true,
      desc: '매일 직접 손질해 튀겨낸 바삭하고 두툼한 100% 수제 흑돼지 돈가스',
      detailDesc: '기성품을 쓰지 않고 매일 아침 직접 손질한 제주 흑돼지 등심을 주문 즉시 바삭하게 튀겨내는 여루다 대표 메뉴입니다.',
      image: './images/menu-cutlet.jpg?v=4',
      optionGroups: [
        {
          label: '양 선택',
          options: [
            { label: '기본', extra: 0 },
            { label: '곱빼기 (+2,000원)', extra: 2000 }
          ]
        }
      ]
    },
    {
      id: 'cheese_cutlet',
      category: 'cutlet',
      title: '치즈 돈가스',
      price: 12000,
      priceText: '12,000원',
      badges: [{ label: '아이·가족 추천', tone: 'warm' }],
      modalBadge: '아이·가족 추천',
      familyPick: true,
      desc: '고소한 치즈를 듬뿍 품은 부드러운 수제 돈가스',
      detailDesc: '바삭한 튀김옷 속에 고소한 치즈를 듬뿍 채워 아이부터 어른까지 부담 없이 즐기는 인기 수제 돈가스입니다. (치즈돈가스는 곱빼기 불가)',
      image: './images/menu-cheese-cutlet.jpg?v=3',
      optionGroups: [
        {
          label: '구성',
          options: [{ label: '기본 (곱빼기 불가)', extra: 0 }]
        }
      ]
    },
    {
      id: 'spicy_seafood_cutlet',
      category: 'cutlet',
      title: '매콤 해물 돈가스',
      price: 11000,
      priceText: '11,000원',
      badges: [{ label: '여루다 시그니처', tone: 'signature' }],
      modalBadge: '여루다 시그니처',
      familyPick: false,
      desc: '바삭한 수제 돈가스 위에 중식 직화로 볶아낸 매콤한 해물을 올린 퓨전 메뉴',
      detailDesc: '수제 돈가스의 바삭함과 20년 중식 내공의 매콤한 해물 볶음이 한 접시에 어우러진 여루다만의 퓨전 별미입니다.',
      image: './images/menu-spicy-seafood-cutlet.jpg',
      optionGroups: [
        {
          label: '양 선택',
          options: [
            { label: '기본', extra: 0 },
            { label: '곱빼기 (+2,000원)', extra: 2000 }
          ]
        }
      ]
    },
    {
      id: 'pepper_japchae_cutlet',
      category: 'cutlet',
      title: '고추 잡채돈가스',
      price: 11000,
      priceText: '11,000원',
      badges: [
        { label: '여루다 시그니처', tone: 'signature' },
        { label: '별미 추천', tone: 'warm' }
      ],
      modalBadge: '여루다 시그니처 · 별미 추천',
      familyPick: true,
      desc: '아삭한 고추잡채의 직화 풍미와 수제 돈가스가 어우러진 별미',
      detailDesc: '센 불에 아삭하게 볶아낸 고추잡채의 감칠맛과 바삭한 수제 돈가스가 조화롭게 어우러집니다.',
      image: './images/menu-pepper-japchae-cutlet.jpg',
      optionGroups: [
        {
          label: '양 선택',
          options: [
            { label: '기본', extra: 0 },
            { label: '곱빼기 (+2,000원)', extra: 2000 }
          ]
        }
      ]
    },

    // 면류
    {
      id: 'jjamppong',
      category: 'noodle',
      title: '고기 짬뽕',
      price: 10000,
      priceText: '10,000원',
      badges: [{ label: '대표', tone: 'accent' }],
      modalBadge: '대표',
      familyPick: true,
      desc: '20년 중식 직화 화력으로 볶아내 깊고 진한 풍미를 살린 고기 짬뽕',
      detailDesc: '2004년부터 이어온 중식 직화 화력으로 채소와 고기를 웍에 볶아내 깊고 진한 풍미와 묵직한 국물 맛을 냅니다.',
      image: './images/menu-jjamppong.jpg',
      optionGroups: [
        {
          label: '맛 · 구성 선택',
          options: [
            { label: '보통맛 (면)', extra: 0 },
            { label: '얼큰한맛 (면)', extra: 0 },
            { label: '밥으로 변경', extra: 0 }
          ]
        },
        {
          label: '양 선택',
          options: [
            { label: '보통', extra: 0 },
            { label: '곱빼기 (+2,000원)', extra: 2000 }
          ]
        }
      ]
    },
    {
      id: 'seafood_jjamppong',
      category: 'noodle',
      title: '해물 짬뽕',
      price: 10000,
      priceText: '10,000원',
      badges: [],
      modalBadge: '',
      familyPick: true,
      desc: '신선한 해산물을 듬뿍 넣고 직화로 얼큰하게 끓여낸 시원한 해물 짬뽕',
      detailDesc: '신선한 해산물의 시원한 감칠맛과 중식 직화 풍미가 어우러져 속이 확 풀리는 얼큰한 해물 짬뽕입니다.',
      image: './images/menu-seafood-jjamppong.jpg',
      optionGroups: [
        {
          label: '맛 · 구성 선택',
          options: [
            { label: '보통맛 (면)', extra: 0 },
            { label: '얼큰한맛 (면)', extra: 0 },
            { label: '밥으로 변경', extra: 0 }
          ]
        },
        {
          label: '양 선택',
          options: [
            { label: '보통', extra: 0 },
            { label: '곱빼기 (+2,000원)', extra: 2000 }
          ]
        }
      ]
    },
    {
      id: 'nagasaki_jjamppong',
      category: 'noodle',
      title: '나가사키 짬뽕',
      price: 11000,
      priceText: '11,000원',
      badges: [],
      modalBadge: '',
      familyPick: true,
      desc: '매운 음식을 못 드시는 분도 즐기기 좋은 깊고 진한 짬뽕',
      detailDesc: '맵지 않고 깊고 구수하게 우려낸 진한 짬뽕으로, 아이와 어르신 모두가 편안하게 즐기실 수 있습니다.',
      image: './images/menu-nagasaki-jjamppong.jpg',
      optionGroups: [
        {
          label: '구성 선택',
          options: [
            { label: '면', extra: 0 },
            { label: '밥으로 변경', extra: 0 }
          ]
        },
        {
          label: '양 선택',
          options: [
            { label: '보통', extra: 0 },
            { label: '곱빼기 (+2,000원)', extra: 2000 }
          ]
        }
      ]
    },
    {
      id: 'bokkeum_jjamppong',
      category: 'noodle',
      title: '볶음 짬뽕',
      price: 11000,
      priceText: '1인 11,000원 / 2인 20,000원',
      badges: [{ label: '인기 별미', tone: 'neutral' }],
      modalBadge: '인기 별미',
      familyPick: false,
      desc: '특제 양념과 해물·채소를 센 불에 볶아낸 감칠맛 가득 볶음 짬뽕',
      detailDesc: '국물 없이 특제 양념과 해물·채소를 강한 화력으로 볶아내 면발에 직화 풍미가 배어든 인기 별미입니다.',
      image: './images/menu-bokkeum-jjamppong.jpg',
      optionGroups: [
        {
          label: '인원 · 맛 선택',
          options: [
            { label: '1인 (보통맛)', extra: 0 },
            { label: '1인 (매운맛)', extra: 0 },
            { label: '2인 (+9,000원)', extra: 9000 }
          ]
        }
      ]
    },
    /* =========================================================================
       [겨울 시즌 숨김 — 내년 여름 재오픈 시 아래 주석을 해제해 주세요]
    {
      id: 'blackpork_naengjjamppong',
      category: 'noodle',
      title: '흑돼지냉짬뽕',
      price: 11000,
      priceText: '11,000원',
      badges: [{ label: '여름 한정', tone: 'accent' }],
      modalBadge: '여름 한정',
      familyPick: false,
      summerSpecial: true,
      desc: '시원하고 새콤달콤한 특제 냉짬뽕 육수에 부드러운 제주 흑돼지와 달걀 지단을 듬뿍 올린 여름 별미',
      detailDesc: '살얼음 동동 띄운 시원하고 새콤달콤한 특제 냉짬뽕 육수 위에 부드러운 제주 흑돼지와 고소한 달걀 지단을 수북하게 올린 여름 한정 별미입니다.',
      image: './images/menu-blackpork-naengjjamppong.jpg',
      optionGroups: [
        {
          label: '양 선택',
          options: [
            { label: '보통', extra: 0 },
            { label: '곱빼기 (+2,000원)', extra: 2000 }
          ]
        }
      ]
    },
    {
      id: 'jokbal_naengjjamppong',
      category: 'noodle',
      title: '족발냉짬뽕',
      price: 13000,
      priceText: '13,000원',
      badges: [{ label: '여름 한정', tone: 'accent' }],
      modalBadge: '여름 한정',
      familyPick: false,
      summerSpecial: true,
      desc: '쫄깃하고 담백한 족발과 아삭한 채소, 살얼음 동동 매콤새콤 육수가 어우러진 시원한 보양 냉짬뽕',
      detailDesc: '쫄깃하고 담백하게 삶아낸 족발을 그릇 가득 올리고 아삭한 채소와 달걀 지단, 살얼음 매콤새콤 특제 육수를 더한 여름 한정 보양 냉짬뽕입니다.',
      image: './images/menu-jokbal-naengjjamppong.jpg',
      optionGroups: [
        {
          label: '양 선택',
          options: [
            { label: '보통', extra: 0 },
            { label: '곱빼기 (+2,000원)', extra: 2000 }
          ]
        }
      ]
    },
       ========================================================================= */

    // 덮밥·정식
    {
      id: 'jeyuk',
      category: 'rice',
      title: '흑돼지 제육덮밥',
      price: 8000,
      priceText: '8,000원',
      badges: [{ label: '대표', tone: 'accent' }],
      modalBadge: '대표',
      familyPick: true,
      desc: '제주 흑돼지를 20년 중식 직화로 볶아내 푸짐하게 담은 든든한 한 끼',
      detailDesc: '제주 흑돼지를 특제 양념과 중식 화력으로 빠르게 볶아내 밥 한 그릇 뚝딱 비우게 되는 여루다 대표 덮밥입니다.',
      image: './images/menu-jeyuk.jpg',
      optionGroups: [
        {
          label: '맛 선택',
          options: [
            { label: '보통맛', extra: 0 },
            { label: '매운맛', extra: 0 }
          ]
        },
        {
          label: '양 선택',
          options: [
            { label: '보통', extra: 0 },
            { label: '곱빼기 (+2,000원)', extra: 2000 }
          ]
        }
      ]
    },
    {
      id: 'jokbal_set',
      category: 'rice',
      title: '족발 정식',
      price: 11000,
      priceText: '11,000원',
      badges: [{ label: '든든한 한 상', tone: 'neutral' }],
      modalBadge: '든든한 한 상',
      familyPick: false,
      desc: '부드럽게 삶아낸 족발과 밥을 함께 즐기는 정식 메뉴',
      detailDesc: '잡내 없이 부드럽게 삶아낸 족발과 따뜻한 밥을 한 상으로 든든하게 즐기실 수 있습니다.',
      image: './images/menu-jokbal-set.jpg',
      optionGroups: [
        {
          label: '양 선택',
          options: [
            { label: '기본', extra: 0 },
            { label: '곱빼기 (+2,000원)', extra: 2000 }
          ]
        }
      ]
    },

    // 추가 메뉴
    {
      id: 'fried_shrimp',
      category: 'side',
      title: '새우튀김',
      price: 5000,
      priceText: '5,000원',
      badges: [{ label: '아이 간식 추천', tone: 'warm' }],
      modalBadge: '아이 간식 추천',
      familyPick: true,
      desc: '바삭하게 튀겨내 아이들이 좋아하는 고소한 새우튀김',
      detailDesc: '주문 즉시 노릇하고 바삭하게 튀겨내 아이들 간식이나 식사 곁들임으로 인기가 많습니다.',
      image: './images/menu-fried-shrimp.jpg',
      icon: 'set_meal',
      optionGroups: [
        {
          label: '구성',
          options: [{ label: '기본', extra: 0 }]
        }
      ]
    },
    {
      id: 'fried_crab',
      category: 'side',
      title: '게살튀김',
      price: 5000,
      priceText: '5,000원',
      badges: [{ label: '아이 간식 추천', tone: 'warm' }],
      modalBadge: '아이 간식 추천',
      familyPick: true,
      desc: '부드러운 게살의 풍미가 살아있는 바삭한 게살튀김',
      detailDesc: '겉은 바삭하고 속은 부드러운 게살 풍미가 살아있어 남녀노소 부담 없이 곁들이기 좋습니다.',
      image: './images/menu-fried-crab.jpg',
      icon: 'tapas',
      optionGroups: [
        {
          label: '구성',
          options: [{ label: '기본', extra: 0 }]
        }
      ]
    },
    {
      id: 'nanjawanseu',
      category: 'side',
      title: '난자완스',
      price: 6000,
      priceText: '6,000원',
      badges: [{ label: '온 가족 곁들임', tone: 'blue' }],
      modalBadge: '온 가족 곁들임',
      familyPick: true,
      desc: '부드러운 고기 완자와 아삭한 채소를 중식 특제 소스로 볶아낸 인기 곁들임',
      detailDesc: '부드럽게 빚은 고기 완자와 채소를 중식 특제 소스에 촉촉하게 볶아내 온 가족 식탁에 함께 올리기 좋은 별미입니다.',
      image: './images/hero.jpg',
      hasOwnPhoto: false,
      icon: 'dinner_dining',
      optionGroups: [
        {
          label: '구성',
          options: [{ label: '기본', extra: 0 }]
        }
      ]
    }
  ],

  initialReviews: []
};
