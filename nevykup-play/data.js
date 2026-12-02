// Данные «Невыкупа»: предметы, посылки, улучшения ПВЗ, товары за голоса. Картинки — assets/items/<img>.png (Fluent Emoji, MIT).
// Цена посылки ≈ ожидаемая стоимость содержимого / 0.85 — вскрывать и продавать в среднем чуть в минус, растёт игрок за счёт ПВЗ.
window.NV = {
  RAR: [
    {name: 'Хлам', color: '#8d93a0', set: .05},
    {name: 'Обычное', color: '#4fc36b', set: .10},
    {name: 'Редкое', color: '#3d8bff', set: .20},
    {name: 'Эпик', color: '#b04dff', set: .40},
    {name: 'Легенда', color: '#ffb020', set: .80},
    {name: 'Мифик', color: '#ff3b5c', set: 2.0},
  ],
  // [название, запасная картинка (Fluent Emoji), редкость, цена продажи ₽, id своей картинки assets/art/<id>.webp — есть, если id в ART]
  // Товары «как настоящие», но без логотипов и с пародийными названиями (чужие товарные знаки VK запрещает).
  ITEMS: [
    ['Носки «Найки»', 'socks', 0, 2, 'socks'], ['Чек на три метра', 'receipt', 0, 3, 'receipt'],
    ['Зарядка «оригинал»', 'electric_plug', 0, 4, 'cable'], ['Чехол с трещиной', 'mobile_phone', 0, 3, 'case'],
    ['Шлёпки «Адидос»', 'thong_sandal', 0, 5, 'slides'], ['Мыло «Дав-Дав»', 'soap', 0, 5, 'soap'],
    ['Спиннер', 'yo-yo', 0, 4, 'spinner'], ['Губка для кроссов', 'sponge', 0, 8, 'sponge'],
    ['Брелок-мишка', 'teddy_bear', 0, 6, 'keychain'], ['Рулон «Мягкий знак»', 'roll_of_paper', 0, 7, 'paper'],
    ['Кепка «Нью Ёрк»', 'billed_cap', 1, 18, 'cap'], ['Худи оверсайз', 'coat', 1, 22, 'hoodie'],
    ['Проводные наушники', 'headphone', 1, 15, 'earphones'], ['Термокружка', 'hot_beverage', 1, 35, 'mug'],
    ['Колонка-малышка', 'speaker_high_volume', 1, 20, 'speaker_s'], ['Фитнес-браслет', 'watch', 1, 25, 'band'],
    ['Пауэрбанк', 'battery', 1, 30, 'powerbank'], ['Шарф «Барбарис»', 'scarf', 1, 28, 'scarf'],
    ['Джинсы-трубы', 'jeans', 1, 38, 'jeans'], ['Кольцевая лампа', 'light_bulb', 1, 40, 'ringlight'],
    ['ЭйрПодсы', 'headphone', 2, 110, 'pods'], ['Кроссы «Эйр Джорджан»', 'running_shoe', 2, 130, 'sneakers'],
    ['Электросамокат', 'kick_scooter', 2, 160, 'escooter'], ['Электрогитара', 'guitar', 2, 180, 'guitar'],
    ['Мишка 1,5 метра', 'teddy_bear', 2, 90, 'bear'], ['Плёночный фотик', 'camera', 2, 150, 'camera'],
    ['Умная колонка «Олеся»', 'radio', 2, 80, 'speaker_smart'], ['Смарт-часы «яВотч»', 'watch', 2, 140, 'watch'],
    ['Духи «Шанелька»', 'lotion_bottle', 2, 100, 'perfume'], ['Геймерская мышь', 'computer_mouse', 2, 200, 'mouse'],
    ['яФон 15 Про', 'mobile_phone', 3, 900, 'phone15'], ['Ноутбук «ЯкБук»', 'laptop', 3, 1200, 'laptop'],
    ['ПлейБокс 5', 'video_game', 3, 600, 'console'], ['Телевизор 65"', 'television', 3, 1100, 'tv'],
    ['Робот-пылесос', 'robot', 3, 1000, 'vacuum'], ['Квадрокоптер', 'helicopter', 3, 700, 'drone'],
    ['Консоль «Свитчик»', 'joystick', 3, 500, 'switch'], ['VR-шлем', 'goggles', 3, 800, 'vr'],
    ['Золотая цепь', 'chains', 4, 8000, 'chain'], ['Кольцо с бриллиантом', 'ring', 4, 9000, 'diamond_ring'],
    ['Часы «Ролекус»', 'watch', 4, 6000, 'rolex'], ['Игровой ПК в подсветке', 'desktop_computer', 4, 4500, 'pc'],
    ['яФон 16 Про Макс (золото)', 'mobile_phone', 4, 7000, 'phone16'], ['Видеокарта 5090', 'gear', 4, 5000, 'gpu'],
    ['Электрокар в пупырке', 'automobile', 5, 120000, 'car'], ['Спортбайк', 'motorcycle', 5, 90000, 'bike'],
    ['Бриллиант 10 карат', 'gem_stone', 5, 70000, 'diamond'], ['Катер', 'speedboat', 5, 80000, 'boat'],
    ['Ключи от студии в Москве', 'house', 5, 60000, 'flat'], ['Суперкар «Ламбурги»', 'racing_car', 5, 100000, 'supercar'],
  ],
  ART: ['band', 'bear', 'bike', 'boat', 'cable', 'camera', 'cap', 'car', 'case', 'chain', 'console', 'diamond', 'diamond_ring', 'drone', 'earphones', 'escooter', 'flat', 'gpu', 'guitar', 'hoodie', 'jeans', 'keychain', 'mouse', 'mug', 'paper', 'pc', 'perfume', 'phone15', 'phone16', 'pods', 'powerbank', 'receipt', 'ringlight', 'rolex', 'slides', 'soap', 'socks', 'speaker_s', 'speaker_smart', 'spinner', 'sponge', 'supercar', 'switch', 'vacuum', 'vr', 'watch'],  // id готовых картинок assets/art/<id>.webp (добавляет tools/art.py)
  // посылки: шансы по редкостям в %, цена в ₽ или ключах (key: true); free — раз в cd секунд
  BOXES: [
    {id: 'bag', col: '#4fc36b', name: 'Пакет-майка', img: 'shopping_bags', free: true, cd: 180, odds: [70, 25, 4.5, .5, 0, 0]},
    {id: 's', col: '#3d8bff', name: 'Коробка S', img: 'package', price: 150, odds: [45, 38, 13, 3.5, .45, .05]},
    {id: 'm', col: '#7b5cff', name: 'Коробка M', img: 'package', price: 480, odds: [20, 40, 28, 10, 1.8, .2], tint: 'hue-rotate(-25deg) saturate(1.4)'},
    {id: 'l', col: '#b04dff', name: 'Коробка L', img: 'package', price: 1700, odds: [5, 25, 40, 23, 6, 1], tint: 'hue-rotate(180deg) saturate(1.3)'},
    {id: 'pal', col: '#ff4fd8', name: 'Палета невыкупа', img: 'card_index_dividers', price: 4300, odds: [0, 10, 38, 35, 14, 3]},
    {id: 'cn', col: '#ffb020', name: 'Посылка из Китая', img: 'wrapped_gift', price: 8000, odds: [0, 0, 25, 45, 24, 6]},
    {id: 'bb', col: '#ff3b5c', name: 'Чёрный ящик', img: 'package', key: 1, odds: [0, 0, 10, 45, 35, 10], tint: 'brightness(.35) contrast(1.4)'},
  ],
  // улучшения ПВЗ: прибавка ₽/с за уровень, первая цена, рост цены
  UPS: [
    {name: 'Полки', add: 1, cost: 40, k: 1.17},
    {name: 'Стажёр на выдаче', add: 6, cost: 600, k: 1.19},
    {name: 'Второе окно', add: 30, cost: 7500, k: 1.21},
    {name: 'Примерочная', add: 150, cost: 90000, k: 1.23},
    {name: 'Постамат', add: 800, cost: 1100000, k: 1.25},
    {name: 'Склад-гигант', add: 4000, cost: 14000000, k: 1.27},
  ],
  // товары за голоса (те же id — в pay-items.json сервера)
  PAY: [
    {id: 'start', name: 'Стартовый набор', note: '5 ключей + 5 000 ₽, один раз', votes: 9, keys: 5, money: 5000, once: true},
    {id: 'keys3', name: '3 ключа', votes: 5, keys: 3},
    {id: 'keys10', name: '10 ключей', votes: 14, keys: 10},
    {id: 'keys30', name: '30 ключей', note: 'выгоднее на 20%', votes: 36, keys: 30},
    {id: 'keys100', name: '100 ключей', note: 'выгоднее на 30%', votes: 99, keys: 100},
    {id: 'noads', name: 'Без рекламы', note: 'убирает баннер и рекламу между вскрытиями', votes: 49, noads: true, once: true},
  ],
  WHEEL: [  // [текст, вес, награда]
    ['300 ₽', 30, {money: 300}], ['1 000 ₽', 22, {money: 1000}], ['Коробка M', 18, {box: 'm'}], ['3 000 ₽', 12, {money: 3000}],
    ['Коробка L', 9, {box: 'l'}], ['10 000 ₽', 5, {money: 10000}], ['Ключ', 4, {keys: 1}],
  ],
};
