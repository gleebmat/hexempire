const gameLanguages={en:'English',zh:'中文',hi:'हिन्दी',es:'Español',ar:'العربية',fr:'Français',bn:'বাংলা',pt:'Português',ru:'Русский',id:'Bahasa Indonesia',de:'Deutsch'};
let gameLanguage=Object.hasOwn(gameLanguages,S.get('hxlang'))?S.get('hxlang'):'en';
// The order is shared by the compact offline phrase tables and the language picker.
const phraseTable=new Map();
function addPhrases(lines){
  for(const line of lines.trim().split('\n')){
    const words=line.trim().split('|');
    if(words.length!==10)throw Error('Incomplete language row: '+words[0]);
    phraseTable.set(words[0].toLowerCase(),Object.fromEntries(Object.keys(gameLanguages).slice(0,10).map((lang,i)=>[lang,words[i]])));
  }
}
addPhrases(`
Play|开始|खेलें|Jugar|العب|Jouer|খেলুন|Jogar|Играть|Main
Settings|设置|सेटिंग्स|Ajustes|الإعدادات|Paramètres|সেটিংস|Configurações|Настройки|Pengaturan
Language|语言|भाषा|Idioma|اللغة|Langue|ভাষা|Idioma|Язык|Bahasa
Exit|退出|बाहर जाएँ|Salir|خروج|Quitter|প্রস্থান|Sair|Выход|Keluar
Back|返回|वापस|Volver|رجوع|Retour|ফিরুন|Voltar|Назад|Kembali
Continue|继续|जारी रखें|Continuar|متابعة|Continuer|চালিয়ে যান|Continuar|Продолжить|Lanjutkan
Main menu|主菜单|मुख्य मेनू|Menú principal|القائمة الرئيسية|Menu principal|প্রধান মেনু|Menu principal|Главное меню|Menu utama
Who goes there?|来者何人？|आप कौन हैं?|¿Quién va?|من الطارق؟|Qui va là ?|কে ওখানে?|Quem vem lá?|Кто идёт?|Siapa di sana?
Sign in / Create account|登录或注册|प्रवेश / खाता बनाएँ|Entrar / crear cuenta|دخول / إنشاء حساب|Connexion / inscription|প্রবেশ / নিবন্ধন|Entrar / criar conta|Вход / регистрация|Masuk / buat akun
Play as guest|游客模式|अतिथि के रूप में खेलें|Jugar como invitado|العب كضيف|Jouer en invité|অতিথি হিসেবে খেলুন|Jogar como visitante|Играть как гость|Main sebagai tamu
Your name|你的名字|आपका नाम|Tu nombre|اسمك|Votre nom|আপনার নাম|Seu nome|Ваше имя|Nama Anda
Sign in|登录|प्रवेश करें|Entrar|تسجيل الدخول|Connexion|প্রবেশ করুন|Entrar|Войти|Masuk
Sign out|退出账号|साइन आउट|Cerrar sesión|تسجيل الخروج|Déconnexion|লগআউট|Sair da conta|Выйти|Keluar akun
Create account|创建账号|खाता बनाएँ|Crear cuenta|إنشاء حساب|Créer un compte|অ্যাকাউন্ট তৈরি করুন|Criar conta|Создать аккаунт|Buat akun
New account|新账号|नया खाता|Nueva cuenta|حساب جديد|Nouveau compte|নতুন অ্যাকাউন্ট|Nova conta|Новый аккаунт|Akun baru
vs 3 Bots|对战三名电脑|3 बॉट से खेलें|Contra 3 bots|ضد ٣ خصوم آليين|Contre 3 bots|৩ বটের বিরুদ্ধে|Contra 3 bots|Против 3 ботов|Lawan 3 bot
Quick Match|快速匹配|त्वरित मैच|Partida rápida|مباراة سريعة|Partie rapide|দ্রুত ম্যাচ|Partida rápida|Быстрый матч|Laga cepat
Create lobby|创建房间|लॉबी बनाएँ|Crear sala|إنشاء ردهة|Créer un salon|লবি তৈরি করুন|Criar sala|Создать лобби|Buat lobi
Join lobby|加入房间|लॉबी से जुड़ें|Unirse a una sala|انضمام إلى ردهة|Rejoindre un salon|লবিতে যোগ দিন|Entrar na sala|Войти в лобби|Gabung lobi
Hall of Fame|荣誉殿堂|कीर्ति सदन|Salón de la fama|قاعة المشاهير|Panthéon|গৌরবমঞ্চ|Hall da fama|Зал славы|Balai kejayaan
Shop|商店|दुकान|Tienda|المتجر|Boutique|দোকান|Loja|Магазин|Toko
Quests|任务|अभियान|Misiones|المهام|Quêtes|অভিযান|Missões|Задания|Misi
Road to Glory|荣耀之路|गौरव पथ|Camino a la gloria|طريق المجد|Route de la gloire|গৌরবের পথ|Caminho da glória|Путь славы|Jalan kejayaan
Daily quests|每日任务|दैनिक अभियान|Misiones diarias|المهام اليومية|Quêtes du jour|দৈনিক অভিযান|Missões diárias|Задания дня|Misi harian
Interface|界面|इंटरफ़ेस|Interfaz|الواجهة|Interface|ইন্টারফেস|Interface|Интерфейс|Antarmuka
Classic|经典|क्लासिक|Clásica|كلاسيكي|Classique|ক্লাসিক|Clássica|Классика|Klasik
Medieval|中世纪|मध्ययुगीन|Medieval|قروسطي|Médiéval|মধ্যযুগীয়|Medieval|Средневековье|Abad pertengahan
Music|音乐|संगीत|Música|الموسيقى|Musique|সংগীত|Música|Музыка|Musik
Volume|音量|ध्वनि स्तर|Volumen|مستوى الصوت|Volume|শব্দের মাত্রা|Volume|Громкость|Volume
Sound effects|音效|ध्वनि प्रभाव|Efectos de sonido|المؤثرات الصوتية|Effets sonores|শব্দপ্রভাব|Efeitos sonoros|Звуковые эффекты|Efek suara
Fullscreen|全屏|पूर्ण स्क्रीन|Pantalla completa|ملء الشاشة|Plein écran|পূর্ণপর্দা|Tela cheia|Во весь экран|Layar penuh
On|开|चालू|Sí|تشغيل|Activé|চালু|Ativado|Вкл.|Aktif
Off|关|बंद|No|إيقاف|Désactivé|বন্ধ|Desativado|Выкл.|Nonaktif
Tutorial|教程|प्रशिक्षण|Tutorial|التدريب|Tutoriel|প্রশিক্ষণ|Tutorial|Обучение|Tutorial
Play tutorial|开始教程|प्रशिक्षण खेलें|Jugar el tutorial|بدء التدريب|Lancer le tutoriel|প্রশিক্ষণ শুরু করুন|Iniciar tutorial|Начать обучение|Mulai tutorial
Skip tutorial|跳过教程|प्रशिक्षण छोड़ें|Omitir tutorial|تخطي التدريب|Passer le tutoriel|প্রশিক্ষণ এড়ান|Pular tutorial|Пропустить|Lewati tutorial
Return|返回|वापस|Volver|العودة|Retour|ফিরুন|Voltar|Назад|Kembali
Summon your rivals|召集对手|प्रतिद्वंद्वी चुनें|Convoca a tus rivales|استدع خصومك|Convoquez vos rivaux|প্রতিপক্ষ বাছুন|Convoque seus rivais|Выберите соперников|Pilih lawan
Amateur|初学者|शुरुआती|Principiante|مبتدئ|Amateur|নবীন|Iniciante|Новичок|Pemula
Medium|中等|मध्यम|Intermedio|متوسط|Moyen|মাঝারি|Médio|Средний|Sedang
Master|大师|माहिर|Maestro|خبير|Maître|দক্ষ|Mestre|Мастер|Mahir
Easy|简单|आसान|Fácil|سهل|Facile|সহজ|Fácil|Легко|Mudah
Hard|困难|कठिन|Difícil|صعب|Difficile|কঠিন|Difícil|Сложно|Sulit
Match rewards|对局奖励|मैच पुरस्कार|Premios de partida|مكافآت المباراة|Récompenses|ম্যাচের পুরস্কার|Recompensas|Награды за матч|Hadiah laga
Raise the banners|开始对局|मैच शुरू करें|Iniciar partida|ابدأ المباراة|Lancer la partie|ম্যাচ শুরু করুন|Iniciar partida|Начать матч|Mulai laga
Standard|标准|सामान्य|Estándar|عادي|Standard|সাধারণ|Padrão|Обычный|Standar
With quests|启用任务|अभियानों सहित|Con misiones|مع مهام|Avec quêtes|অভিযানসহ|Com missões|С заданиями|Dengan misi
Classic match|经典对局|सामान्य मैच|Partida clásica|مباراة عادية|Partie classique|সাধারণ ম্যাচ|Partida clássica|Обычный матч|Laga klasik
Personal quest match|个人任务对局|व्यक्तिगत अभियान मैच|Partida con misión|مباراة بمهمة شخصية|Partie avec quête|ব্যক্তিগত অভিযানের ম্যাচ|Partida com missão|Матч с заданием|Laga dengan misi
Room code|房间代码|लॉबी कोड|Código de sala|رمز الردهة|Code du salon|লবি কোড|Código da sala|Код лобби|Kode lobi
Choose your priorities|排列优先级|अपनी प्राथमिकता चुनें|Ordena tus preferencias|رتب أولوياتك|Classez vos choix|পছন্দের ক্রম ঠিক করুন|Ordene suas escolhas|Расставьте приоритеты|Urutkan pilihan
Priorities|优先级|प्राथमिकताएँ|Prioridades|الأولويات|Priorités|অগ্রাধিকার|Prioridades|Приоритеты|Prioritas
Bids|出价|बोलियाँ|Pujas|العروض|Enchères|দর|Lances|Ставки|Tawaran
Your realm|你的王国|आपका राज्य|Tu reino|مملكتك|Votre royaume|আপনার রাজ্য|Seu reino|Ваше королевство|Kerajaan Anda
Earnings|收益|कमाई|Ganancias|الأرباح|Gains|আয়|Ganhos|Доход|Pendapatan
Your bid|你的出价|आपकी बोली|Tu puja|عرضك|Votre enchère|আপনার দর|Seu lance|Ваша ставка|Tawaran Anda
Lock in|确认出价|बोली तय करें|Confirmar|تأكيد|Confirmer|নিশ্চিত করুন|Confirmar|Подтвердить|Kunci
Auction results|拍卖结果|नीलामी परिणाम|Resultado de subasta|نتائج المزاد|Résultats des enchères|নিলামের ফল|Resultado do leilão|Итоги торгов|Hasil lelang
Ruler|领主|शासक|Gobernante|الحاكم|Souverain|শাসক|Governante|Правитель|Penguasa
Wanted|首选|मनचाहा|Preferida|المرغوب|Souhaité|চেয়েছিলেন|Desejado|Желаемое|Diinginkan
Won|赢得|प्राप्त|Obtenida|المكتسب|Obtenu|পেয়েছেন|Obtido|Получено|Didapat
Paid|已付|भुगतान|Pagado|المدفوع|Payé|মূল্য|Pago|Уплачено|Dibayar
Rotate|旋转|घुमाएँ|Girar|تدوير|Tourner|ঘোরান|Girar|Повернуть|Putar
Place|放置|रखें|Colocar|ضع|Placer|রাখুন|Colocar|Поставить|Letakkan
Discard|弃置|त्यागें|Descartar|تخلص|Défausser|বাদ দিন|Descartar|Сбросить|Buang
Tile placed|已放置|टाइल रखी गई|Ficha colocada|تم وضع القطعة|Tuile posée|টাইল রাখা হয়েছে|Peça colocada|Кость выложена|Ubin terpasang
Round|回合|दौर|Ronda|الجولة|Manche|পর্ব|Rodada|Раунд|Ronde
Final Reckoning|最终结算|अंतिम परिणाम|Resultado final|الحصيلة النهائية|Bilan final|চূড়ান্ত ফল|Resultado final|Итоги матча|Hasil akhir
Play again|再玩一次|फिर खेलें|Jugar otra vez|العب مجددًا|Rejouer|আবার খেলুন|Jogar de novo|Сыграть ещё|Main lagi
Leave this match?|离开对局？|मैच छोड़ें?|¿Salir de la partida?|مغادرة المباراة؟|Quitter cette partie ?|ম্যাচ ছাড়বেন?|Sair da partida?|Покинуть матч?|Tinggalkan laga?
Return to game|返回对局|खेल में लौटें|Volver al juego|العودة للعبة|Revenir au jeu|খেলায় ফিরুন|Voltar ao jogo|Вернуться в игру|Kembali bermain
Leave match|离开对局|मैच छोड़ें|Salir de la partida|مغادرة المباراة|Quitter la partie|ম্যাচ ছাড়ুন|Sair da partida|Покинуть матч|Tinggalkan laga
Choose your commission|选择任务|अभियान चुनें|Elige tu misión|اختر مهمتك|Choisissez votre quête|অভিযান বাছুন|Escolha sua missão|Выберите задание|Pilih misi
Pursue this quest|接受任务|अभियान चुनें|Aceptar misión|قبول المهمة|Accepter la quête|অভিযান নিন|Aceitar missão|Принять задание|Ambil misi
Bid Coins|竞价币|बोली के सिक्के|Monedas de puja|عملات المزايدة|Pièces d’enchère|নিলামের মুদ্রা|Moedas de lance|Монеты торгов|Koin lelang
Royal Gems|皇家宝石|शाही रत्न|Gemas reales|الجواهر الملكية|Gemmes royales|রাজরত্ন|Gemas reais|Королевские самоцветы|Permata kerajaan
Renown|声望|यश|Renombre|الشهرة|Renommée|খ্যাতি|Renome|Слава|Kemasyhuran
Current arena|当前竞技场|वर्तमान अखाड़ा|Arena actual|الساحة الحالية|Arène actuelle|বর্তমান অঙ্গন|Arena atual|Текущая арена|Arena sekarang
Your arena|你的竞技场|आपका अखाड़ा|Tu arena|ساحتك|Votre arène|আপনার অঙ্গন|Sua arena|Ваша арена|Arena Anda
Reached|已到达|प्राप्त|Alcanzada|تم بلوغها|Atteinte|অর্জিত|Alcançada|Открыта|Tercapai
Next arena|下个竞技场|अगला अखाड़ा|Próxima arena|الساحة التالية|Prochaine arène|পরবর্তী অঙ্গন|Próxima arena|Следующая арена|Arena berikutnya
Future arena|后续竞技场|आगामी अखाड़ा|Arena futura|ساحة قادمة|Arène future|ভবিষ্যৎ অঙ্গন|Arena futura|Будущая арена|Arena mendatang
Wins|胜场|जीत|Victorias|الانتصارات|Victoires|জয়|Vitórias|Победы|Menang
Games|场次|मैच|Partidas|المباريات|Parties|ম্যাচ|Partidas|Матчи|Laga
Best|最佳|सर्वश्रेष्ठ|Récord|الأفضل|Record|সেরা|Recorde|Рекорд|Terbaik
Rank|排名|स्थान|Puesto|الترتيب|Rang|স্থান|Posição|Место|Peringkat
Your chronicles|你的战绩|आपका इतिहास|Tus crónicas|سجلاتك|Vos chroniques|আপনার ইতিবৃত্ত|Suas crônicas|Ваша летопись|Riwayat Anda
Crowned rulers|加冕领主|ताजधारी शासक|Gobernantes coronados|الحكام المتوجون|Souverains couronnés|মুকুটপ্রাপ্ত শাসক|Governantes coroados|Венценосцы|Penguasa bermahkota
Avatars|头像|अवतार|Avatares|الصور الرمزية|Avatars|অবতার|Avatares|Аватары|Avatar
Hex designs|地块外观|हेक्स डिज़ाइन|Diseños de hexágonos|تصاميم الخلايا|Terrains|ষড়ভুজের নকশা|Visuais de terrenos|Облики гексов|Desain petak
Kingdoms|王国|राज्य|Reinos|الممالك|Royaumes|রাজ্য|Reinos|Королевства|Kerajaan
Coming soon|即将推出|जल्द आ रहा है|Próximamente|قريبًا|À venir|শীঘ্রই|Em breve|Скоро|Segera hadir
All rarities|所有品质|सभी दुर्लभताएँ|Todas las rarezas|كل درجات الندرة|Toutes les raretés|সব বিরলতা|Todas as raridades|Любая редкость|Semua kelangkaan
All biomes|所有生态|सभी भूभाग|Todos los biomas|كل البيئات|Tous les biomes|সব জীবাঞ্চল|Todos os biomas|Все биомы|Semua bioma
All terrain|所有地形|सभी इलाके|Todos los terrenos|كل التضاريس|Tous les terrains|সব ভূখণ্ড|Todos os terrenos|Все земли|Semua medan
Usual|普通|सामान्य|Común|عادي|Commun|সাধারণ|Comum|Обычный|Biasa
Unusual|不凡|असामान्य|Inusual|غير عادي|Inhabituel|অসাধারণ|Incomum|Необычный|Tidak biasa
Rare|稀有|दुर्लभ|Raro|نادر|Rare|বিরল|Raro|Редкий|Langka
Epic|史诗|महाकाव्य|Épico|ملحمي|Épique|মহাকাব্যিক|Épico|Эпический|Epik
Legendary|传说|पौराणिक|Legendario|أسطوري|Légendaire|কিংবদন্তি|Lendário|Легендарный|Legendaris
Owned|已拥有|अपने|En propiedad|مملوك|Possédé|নিজস্ব|Adquirido|Куплено|Dimiliki
Equipped|已装备|चयनित|Equipado|مجهز|Équipé|ব্যবহৃত|Equipado|Выбрано|Dipakai
Equip|装备|लगाएँ|Equipar|تجهيز|Équiper|ব্যবহার করুন|Equipar|Выбрать|Pakai
Wood|木材|लकड़ी|Madera|خشب|Bois|কাঠ|Madeira|Древесина|Kayu
Wheat|小麦|गेहूँ|Trigo|قمح|Blé|গম|Trigo|Пшеница|Gandum
Fish|鱼|मछली|Pescado|سمك|Poisson|মাছ|Peixe|Рыба|Ikan
Iron|铁|लोहा|Hierro|حديد|Fer|লোহা|Ferro|Железо|Besi
Gold|黄金|सोना|Oro|ذهب|Or|সোনা|Ouro|Золото|Emas
Workshop|工坊|कार्यशाला|Taller|ورشة|Atelier|কর্মশালা|Oficina|Мастерская|Bengkel
Empty field|空地|खाली मैदान|Campo vacío|حقل فارغ|Terrain libre|খালি মাঠ|Campo vazio|Пустое поле|Lahan kosong
Kingdom|王国|राज्य|Reino|مملكة|Royaume|রাজ্য|Reino|Королевство|Kerajaan
`);
addPhrases(`
Learn to rule|学习统治|शासन सीखें|Aprende a gobernar|تعلّم الحكم|Apprenez à régner|শাসন শিখুন|Aprenda a governar|Учитесь править|Belajar memerintah
Set your priorities|设定优先级|प्राथमिकताएँ तय करें|Ordena tus opciones|حدد أولوياتك|Classez vos choix|পছন্দ সাজান|Defina suas escolhas|Выберите порядок|Atur prioritas
Read the auction|查看拍卖|नीलामी देखें|Lee la subasta|نتائج المزاد|Lisez les enchères|নিলাম দেখুন|Confira o leilão|Изучите торги|Baca hasil lelang
Build your kingdom|建设王国|अपना राज्य बनाएँ|Construye tu reino|ابن مملكتك|Bâtissez votre royaume|রাজ্য গড়ুন|Construa seu reino|Постройте королевство|Bangun kerajaan
Count the harvest|计算收益|उपज गिनें|Cuenta la cosecha|احسب المحصول|Comptez la récolte|ফসল গুনুন|Conte a colheita|Подсчёт урожая|Hitung panen
Your first harvest|初次收获|आपकी पहली उपज|Tu primera cosecha|حصادك الأول|Votre première récolte|আপনার প্রথম ফসল|Sua primeira colheita|Первый урожай|Panen pertama
The royal shop|皇家商店|शाही दुकान|La tienda real|المتجر الملكي|La boutique royale|রাজকীয় দোকান|A loja real|Королевская лавка|Toko kerajaan
Choose your table|选择对局|मैच चुनें|Elige tu mesa|اختر طاولتك|Choisissez votre table|টেবিল বেছে নিন|Escolha sua mesa|Выберите стол|Pilih meja
intro.offer|与三个电脑对手进行一轮教学。尝试出价、连接资源并查看王国得分。|तीन बॉट के साथ एक अभ्यास दौर खेलें। बोली लगाएँ, समूह बनाएँ और अंक देखें।|Juega una ronda guiada contra tres bots. Puja, conecta recursos y comprueba tu puntuación.|العب جولة تدريبية أمام ثلاثة خصوم آليين. زايد واربط الموارد وشاهد النقاط.|Jouez une manche guidée contre trois bots. Enchérissez, reliez les ressources et découvrez votre score.|তিন বটের সঙ্গে এক পর্ব অনুশীলন করুন। দর দিন, সম্পদ জুড়ুন আর স্কোর দেখুন।|Jogue uma rodada guiada contra três bots. Dê um lance, conecte recursos e veja a pontuação.|Сыграйте учебный раунд с тремя ботами. Сделайте ставку, соберите группу и посмотрите счёт.|Mainkan satu ronde latihan melawan tiga bot. Tawar, sambungkan sumber daya, lalu lihat skor.
intro.bid|用箭头排序，以滑块出价后确认。按志愿顺序支付全部、一半、四分之一或零。|तीरों से क्रम चुनें, स्लाइडर से बोली लगाकर पुष्टि करें। पसंद के क्रम में पूरी, आधी, चौथाई या शून्य बोली चुकाएँ।|Ordena las fichas, ajusta tu puja y confirma. Pagas todo, la mitad, un cuarto o nada según la opción recibida.|رتب القطع وحدد عرضك ثم أكده. تدفع العرض كله أو نصفه أو ربعه أو لا شيء وفق ترتيب القطعة.|Classez les tuiles, réglez votre enchère et confirmez. Selon le choix obtenu, payez tout, la moitié, le quart ou rien.|টাইল সাজিয়ে স্লাইডারে দর দিন এবং নিশ্চিত করুন। পছন্দ অনুযায়ী পুরো, অর্ধেক, এক চতুর্থাংশ অথবা কিছুই দিতে হয় না।|Ordene as peças, ajuste o lance e confirme. Pague tudo, metade, um quarto ou nada conforme a escolha recebida.|Расставьте кости по порядку, задайте ставку ползунком и подтвердите. За выбор платят всю ставку, половину, четверть или ничего.|Urutkan ubin, atur tawaran, lalu kunci. Bayar penuh, setengah, seperempat, atau gratis sesuai urutan pilihan.
intro.res|出价高者先选。“赢得”是获得的骨牌，“已付”是花费。继续前往王国。|बड़ी बोली पहले चुनती है। प्राप्त टाइल और चुकाई राशि देखें, फिर राज्य में जाएँ।|Las pujas altas eligen primero. Mira tu ficha y lo que pagaste antes de pasar al reino.|تختار العروض الأعلى أولًا. شاهد قطعتك والمبلغ المدفوع ثم تابع إلى مملكتك.|Les meilleures enchères choisissent d’abord. Regardez la tuile obtenue et son coût, puis rejoignez votre royaume.|সর্বোচ্চ দর আগে বেছে নেয়। পাওয়া টাইল আর খরচ দেখে রাজ্যে যান।|O maior lance escolhe primeiro. Veja a peça ganha e o valor pago, depois entre no reino.|Сначала выбирают игроки с высокой ставкой. Проверьте полученную кость и плату, затем откройте королевство.|Penawar tertinggi memilih dulu. Lihat ubin yang didapat dan harga yang dibayar, lalu lanjutkan.
intro.place|点选王国旁的发光空格，可旋转后放置。同类资源成组计分。工坊可加入接触到的每类资源组。|राज्य के पास चमकती जगह छुएँ, घुमाएँ और रखें। समान संसाधन समूह बनाते हैं। कार्यशाला हर छूते संसाधन समूह में गिनी जाती है।|Toca un espacio iluminado, gira y coloca. Los recursos iguales puntúan juntos. Un taller se une a cada grupo de recursos que toca.|اختر خانة مضيئة ثم دوّر القطعة وضعها. تسجل الموارد المتطابقة معًا وتنضم الورشة إلى كل مجموعة تلامسها.|Touchez une case éclairée, tournez et posez. Les ressources identiques marquent ensemble. Un atelier rejoint chaque groupe qu’il touche.|রাজ্যের পাশে আলোকিত ঘর ছুঁয়ে ঘুরিয়ে রাখুন। একই সম্পদ একসঙ্গে স্কোর করে। কর্মশালা প্রতিটি স্পর্শকারী সম্পদদলে যোগ দেয়।|Toque um espaço iluminado, gire e coloque. Recursos iguais pontuam juntos. A oficina participa de cada grupo que toca.|Коснитесь подсвеченного места, поверните кость и положите. Одинаковые ресурсы образуют группу. Мастерская входит в каждую соседнюю группу.|Ketuk ruang bercahaya, putar dan letakkan. Sumber daya sama membentuk kelompok. Bengkel masuk ke setiap kelompok yang disentuhnya.
intro.sum|三块木材得 3 × 3 × 20 金。收益显示本轮增长。九轮后分数最高者获胜。|तीन लकड़ी से 3 × 3 × 20 सोना मिलता है। कमाई इस दौर की बढ़त है। नौ दौर बाद सर्वोच्च अंक जीतते हैं।|Tres maderas dan 3 × 3 × 20 de oro. Las ganancias muestran el aumento de esta ronda. Gana la mayor puntuación tras nueve rondas.|ثلاث خلايا خشب تعطي ٣ × ٣ × ٢٠ ذهبًا. تبين الأرباح زيادة الجولة. يفوز أعلى رصيد بعد تسع جولات.|Trois bois rapportent 3 × 3 × 20 or. Les gains montrent la hausse de cette manche. Le meilleur score après neuf manches gagne.|তিনটি কাঠ দেয় ৩ × ৩ × ২০ সোনা। আয়ে এই পর্বের বৃদ্ধি দেখুন। নয় পর্ব পরে সর্বোচ্চ স্কোর জেতে।|Três madeiras valem 3 × 3 × 20 de ouro. Os ganhos mostram o aumento da rodada. O maior placar após nove rodadas vence.|Три гекса древесины дают 3 × 3 × 20 золота. Доход показывает прирост за раунд. После девяти раундов побеждает наибольший счёт.|Tiga kayu bernilai 3 × 3 × 20 emas. Pendapatan menunjukkan kenaikan ronde ini. Skor tertinggi setelah sembilan ronde menang.
intro.end|你已完成一整轮。接下来看看每日任务、商店和竞技场。|आपने एक पूरा दौर खेला। अब दैनिक अभियान, दुकान और अखाड़े देखें।|Has jugado una ronda completa. Visita las misiones diarias, la tienda y tu arena.|أنهيت جولة كاملة. زر الآن المهام اليومية والمتجر وساحتك.|Vous avez terminé une manche. Découvrez les quêtes, la boutique et votre arène.|একটি পর্ব শেষ। এবার দৈনিক অভিযান, দোকান আর অঙ্গন দেখুন।|Você terminou uma rodada. Conheça as missões, a loja e a arena.|Вы завершили раунд. Теперь посетите задания, магазин и арену.|Anda menyelesaikan satu ronde. Kunjungi misi, toko dan arena.
intro.quests|每日世界时零点更新五项任务。赛前启用任务，每局选一项。同一项可在每局重复获奖。|हर दिन 00:00 UTC पर पाँच अभियान बदलते हैं। मैच से पहले अभियान चालू कर एक चुनें। हर मैच में फिर पुरस्कार पा सकते हैं।|Cinco misiones cambian a las 00:00 UTC. Actívalas antes de jugar y elige una. Puedes repetirla y cobrar una vez en cada partida.|تتبدل خمس مهام عند منتصف الليل بتوقيت UTC. فعّل المهام واختر واحدة لكل مباراة. يمكنك تكرارها وكسب المكافأة في كل مباراة.|Cinq quêtes changent à 00 h UTC. Activez-les avant la partie et choisissez-en une. La même quête peut rapporter une fois à chaque partie.|প্রতিদিন ০০:০০ UTC-তে পাঁচটি অভিযান বদলায়। ম্যাচের আগে চালু করে একটি বাছুন। প্রতি ম্যাচে একই অভিযানের পুরস্কার পেতে পারেন।|Cinco missões mudam à meia-noite UTC. Ative-as antes da partida e escolha uma. A mesma missão pode valer uma recompensa em cada partida.|Пять заданий меняются в полночь UTC. Включите их до матча и выберите одно. Одно и то же задание можно оплачивать в каждом новом матче.|Lima misi berganti pukul 00.00 UTC. Aktifkan sebelum laga dan pilih satu. Misi yang sama memberi hadiah sekali di setiap laga.
intro.shop|用皇家宝石购买外观。左上角徽章显示资源。筛选生态或品质，选用已拥有的外观。|शाही रत्नों से रूप खरीदें। ऊपर का चिह्न संसाधन बताता है। भूभाग या दुर्लभता चुनकर अपना रूप लगाएँ।|Compra diseños con gemas reales. El sello indica el recurso. Filtra por bioma o rareza y equipa un diseño propio.|اشتر التصاميم بالجواهر الملكية. يدل الختم على المورد. صفّ حسب البيئة أو الندرة ثم جهّز تصميمًا تملكه.|Achetez des apparences avec vos gemmes. Le sceau indique la ressource. Filtrez par biome ou rareté, puis équipez un modèle acquis.|রাজরত্নে নকশা কিনুন। মোহরটি সম্পদ চেনায়। জীবাঞ্চল বা বিরলতা বেছে নিজের নকশা ব্যবহার করুন।|Compre visuais com gemas reais. O selo indica o recurso. Filtre por bioma ou raridade e equipe um visual adquirido.|Покупайте облики за самоцветы. Печать показывает ресурс. Отфильтруйте облики по биому или редкости и выберите купленный.|Beli desain dengan Permata Kerajaan. Lambang menunjukkan sumber dayanya. Saring bioma atau kelangkaan dan pakai desain milik Anda.
intro.glory|每场完成的对局都能获得声望。向右浏览竞技场和解锁所需的声望。|हर पूरे मैच से यश मिलता है। अगले अखाड़े और उनकी सीमा देखने के लिए दाईं ओर जाएँ।|Cada partida terminada da renombre. Recorre el camino hacia la derecha para ver las arenas y sus requisitos.|تكسب شهرة عن كل مباراة مكتملة. تابع الطريق إلى اليمين لرؤية الساحات ومتطلباتها.|Chaque partie terminée rapporte de la renommée. Parcourez la route vers la droite pour voir les prochaines arènes et leurs seuils.|প্রতিটি শেষ করা ম্যাচে খ্যাতি পান। পরবর্তী অঙ্গন আর শর্ত দেখতে ডানে যান।|Cada partida concluída rende renome. Percorra a estrada à direita para ver as próximas arenas e seus requisitos.|За каждый завершённый матч дают славу. Двигайтесь вправо, чтобы увидеть следующие арены и пороги.|Setiap laga yang selesai memberi kemasyhuran. Telusuri jalan ke kanan untuk melihat arena dan syaratnya.
intro.home|挑战三个电脑、寻找线上对手或用代码加入好友。点击头像可回到荣耀之路。|तीन बॉट से खेलें, ऑनलाइन मैच खोजें या कोड से मित्रों से जुड़ें। अखाड़ा देखने के लिए अपना चित्र छुएँ।|Juega contra bots, busca rivales o entra con un código. Toca tu retrato para volver al camino de arenas.|العب ضد ثلاثة خصوم آليين أو ابحث عن مباراة أو انضم برمز. اضغط صورتك للعودة إلى طريق المجد.|Affrontez trois bots, trouvez une partie en ligne ou rejoignez un code. Touchez le portrait pour retrouver la route des arènes.|তিন বটের সঙ্গে খেলুন, অনলাইন ম্যাচ খুঁজুন বা কোডে বন্ধুর কাছে যান। অঙ্গনের পথে ফিরতে প্রতিকৃতি ছুঁন।|Enfrente três bots, busque uma partida ou entre por código. Toque no retrato para voltar à estrada das arenas.|Играйте с тремя ботами, ищите онлайн-матч или присоединяйтесь по коду. Нажмите портрет, чтобы открыть путь арен.|Lawan tiga bot, cari laga daring atau gabung teman melalui kode. Ketuk potret untuk kembali ke jalan arena.
objective.group|连接 {n} 个同组{r}地块，工坊也计入。|एक समूह में {n} {r} जोड़ें। कार्यशालाएँ गिनी जाती हैं।|Conecta {n} hexágonos de {r} en un grupo. Cuentan los talleres.|صِل {n} خلايا من {r} في مجموعة واحدة. تُحسب الورش.|Reliez {n} cases de {r} dans un groupe. Les ateliers comptent.|এক দলে {n}টি {r} জুড়ুন। কর্মশালা গণ্য হয়।|Conecte {n} hexágonos de {r} em um grupo. Oficinas contam.|Соедините {n} гексов ресурса «{r}» в одну группу. Мастерские учитываются.|Hubungkan {n} petak {r} dalam satu kelompok. Bengkel ikut dihitung.
objective.stock|放置 {n} 个{r}地块。|राज्य में {n} {r} रखें।|Coloca {n} hexágonos de {r}.|ضع {n} خلايا من {r}.|Posez {n} cases de {r}.|{n}টি {r} রাখুন।|Coloque {n} hexágonos de {r}.|Разместите {n} гексов ресурса «{r}».|Letakkan {n} petak {r}.
objective.diversity|放置 {n} 种不同资源。|{n} अलग संसाधन रखें।|Coloca {n} recursos diferentes.|ضع {n} أنواع مختلفة من الموارد.|Posez {n} types de ressources.|{n} ধরনের সম্পদ রাখুন।|Coloque {n} tipos de recurso.|Разместите {n} видов ресурсов.|Letakkan {n} jenis sumber daya.
objective.resources|放置 {n} 个资源地块。|{n} संसाधन हेक्स रखें।|Coloca {n} hexágonos de recursos.|ضع {n} خلايا موارد.|Posez {n} cases de ressources.|{n}টি সম্পদ ঘর রাখুন।|Coloque {n} hexágonos de recursos.|Разместите {n} ресурсных гексов.|Letakkan {n} petak sumber daya.
objective.score|使王国达到 {n} 金。|राज्य में {n} सोना पाएँ।|Alcanza {n} de oro en tu reino.|اجمع {n} ذهبًا في مملكتك.|Atteignez {n} or dans votre royaume.|রাজ্যে {n} সোনা অর্জন করুন।|Alcance {n} de ouro no reino.|Наберите {n} золота в королевстве.|Capai {n} emas di kerajaan.
objective.border|占据外圈 {n} 个地块。|बाहरी किनारे पर {n} हेक्स भरें।|Ocupa {n} hexágonos del borde exterior.|اشغل {n} خلايا على الحد الخارجي.|Occupez {n} cases du bord extérieur.|বাইরের সীমানায় {n}টি ঘর ভরুন।|Ocupe {n} hexágonos da borda externa.|Займите {n} гексов на внешнем краю.|Isi {n} petak tepi luar.
objective.workshops|放置 {n} 座工坊。|{n} कार्यशालाएँ रखें।|Coloca {n} talleres.|ضع {n} ورش.|Posez {n} ateliers.|{n}টি কর্মশালা রাখুন।|Coloque {n} oficinas.|Поставьте мастерские в количестве {n}.|Letakkan {n} bengkel.
objective.trades|让 {n} 种不同资源各形成至少两个地块的组，工坊也计入。|{n} संसाधन प्रकारों के कम से कम दो-दो के समूह बनाएँ। कार्यशालाएँ गिनी जाती हैं।|Forma grupos de al menos dos para {n} recursos distintos. Cuentan los talleres.|كوّن مجموعات من خليتين فأكثر لـ {n} موارد مختلفة. تُحسب الورش.|Formez des groupes de deux ou plus pour {n} ressources. Les ateliers comptent.|{n} ধরনের সম্পদের প্রতিটিতে অন্তত দুই ঘরের দল গড়ুন। কর্মশালা গণ্য হয়।|Forme grupos de pelo menos dois para {n} recursos diferentes. Oficinas contam.|Соберите группы минимум из двух для {n} видов ресурсов. Мастерские учитываются.|Bentuk kelompok minimal dua untuk {n} jenis sumber daya. Bengkel ikut dihitung.
Matching resource|相同资源|समान संसाधन|un mismo recurso|مورد واحد|même ressource|একই সম্পদ|um mesmo recurso|один ресурс|sumber daya sama
`);
addPhrases(`
Start match|开始对局|मैच शुरू करें|Iniciar partida|ابدأ المباراة|Lancer la partie|ম্যাচ শুরু করুন|Iniciar partida|Начать матч|Mulai laga
Add bot|添加电脑|बॉट जोड़ें|Añadir bot|أضف خصمًا آليًا|Ajouter un bot|বট যোগ করুন|Adicionar bot|Добавить бота|Tambah bot
Remove bot|移除电脑|बॉट हटाएँ|Quitar bot|إزالة خصم آلي|Retirer un bot|বট সরান|Remover bot|Убрать бота|Hapus bot
Leave lobby|离开房间|लॉबी छोड़ें|Salir de la sala|مغادرة الردهة|Quitter le salon|লবি ছাড়ুন|Sair da sala|Покинуть лобби|Tinggalkan lobi
Open seat|空位|खाली स्थान|Plaza libre|مقعد شاغر|Place libre|খালি আসন|Lugar livre|Свободное место|Kursi kosong
Copy code|复制代码|कोड कॉपी करें|Copiar código|انسخ الرمز|Copier le code|কোড কপি করুন|Copiar código|Скопировать код|Salin kode
Difficulty|难度|कठिनाई|Dificultad|الصعوبة|Difficulté|কঠিনতা|Dificuldade|Сложность|Kesulitan
Ready|就绪|तैयार|Listo|جاهز|Prêt|প্রস্তুত|Pronto|Готово|Siap
Choosing…|选择中…|चुन रहे हैं…|Eligiendo…|يختار…|Choix en cours…|বাছছেন…|Escolhendo…|Выбирает…|Memilih…
You|你|आप|Tú|أنت|Vous|আপনি|Você|Вы|Anda
Your commission|你的任务|आपका अभियान|Tu misión|مهمتك|Votre quête|আপনার অভিযান|Sua missão|Ваше задание|Misi Anda
In progress|进行中|जारी|En curso|قيد التنفيذ|En cours|চলছে|Em andamento|В процессе|Berlangsung
Complete|已完成|पूरा|Completada|مكتملة|Terminée|সম্পূর্ণ|Concluída|Выполнено|Selesai
Buy|购买|खरीदें|Comprar|شراء|Acheter|কিনুন|Comprar|Купить|Beli
New pool in|刷新倒计时|नया समूह|Se renuevan en|التجديد بعد|Renouvellement dans|নতুন তালিকা|Renovação em|Смена через|Berganti dalam
Practice|练习|अभ्यास|Práctica|تدريب|Entraînement|অনুশীলন|Prática|Тренировка|Latihan
Multiplayer|多人游戏|मल्टीप्लेयर|Multijugador|لعب جماعي|Multijoueur|বহুখেলোয়াড়|Multijogador|Сетевая игра|Multipemain
Sign in to unlock|登录解锁|प्रवेश से खोलें|Accede para desbloquear|سجّل الدخول للفتح|Connectez-vous|প্রবেশ করে খুলুন|Entre para desbloquear|Требуется вход|Masuk untuk membuka
Credits & licenses|制作与许可|श्रेय व लाइसेंस|Créditos y licencias|الاعتمادات والتراخيص|Crédits et licences|কৃতিত্ব ও লাইসেন্স|Créditos e licenças|Авторы и лицензии|Kredit dan lisensi
Learn again|重温教程|फिर सीखें|Repetir tutorial|إعادة التدريب|Revoir le tutoriel|ফের শিখুন|Rever tutorial|Повторить обучение|Ulangi tutorial
Personal quests|个人任务|व्यक्तिगत अभियान|Misiones personales|مهام شخصية|Quêtes personnelles|ব্যক্তিগত অভিযান|Missões pessoais|Личные задания|Misi pribadi
Start|开始|शुरू करें|Comenzar|ابدأ|Commencer|শুরু|Começar|Начать|Mulai
Your council chamber|你的议事厅|आपकी सभा|Tu sala del consejo|قاعة مجلسك|Votre conseil|আপনার সভাঘর|Sua câmara|Ваш совет|Ruang dewan
Search for rivals|寻找对手|प्रतिद्वंद्वी खोजें|Buscar rivales|ابحث عن خصوم|Chercher des rivaux|প্রতিপক্ষ খুঁজুন|Buscar rivais|Искать соперников|Cari lawan
Choose one quest for this match.|为本场选择一个任务。|इस मैच के लिए एक अभियान चुनें।|Elige una misión para esta partida.|اختر مهمة لهذه المباراة.|Choisissez une quête pour cette partie.|এই ম্যাচে একটি অভিযান বাছুন।|Escolha uma missão para esta partida.|Выберите одно задание на матч.|Pilih satu misi untuk laga ini.
Finish a match to enter the chronicles.|完成一局后可在此查看战绩。|इतिहास में आने के लिए एक मैच पूरा करें।|Termina una partida para entrar en las crónicas.|أكمل مباراة لتدخل السجلات.|Terminez une partie pour entrer dans les chroniques.|ইতিবৃত্তে আসতে একটি ম্যাচ শেষ করুন।|Conclua uma partida para entrar nas crônicas.|Завершите матч, чтобы попасть в летопись.|Selesaikan laga untuk masuk ke riwayat.
Your current match will end for you.|你将离开本场对局。|आपका मौजूदा मैच समाप्त हो जाएगा।|Tu partida actual terminará.|ستنتهي مباراتك الحالية.|Votre partie actuelle prendra fin.|আপনার বর্তমান ম্যাচ শেষ হবে।|Sua partida atual terminará.|Текущий матч для вас закончится.|Laga Anda saat ini akan berakhir.
Leaving ends the match for everyone.|离开会结束所有玩家的对局。|छोड़ने से सभी का मैच समाप्त होगा।|Si sales, termina la partida para todos.|ستؤدي المغادرة إلى إنهاء المباراة للجميع.|Quitter met fin à la partie pour tous.|ছেড়ে গেলে সবার ম্যাচ শেষ হবে।|Sair encerra a partida de todos.|Ваш выход завершит матч для всех.|Keluar mengakhiri laga untuk semua.
`);
const aliases={
  'create a lobby':'create lobby','join a lobby':'join lobby','find your rivals':'search for rivals','choose your daily path':'daily quests','spend royal gems':'royal gems','top lords':'hall of fame','make it your kingdom':'shop','enter a code':'room code','invite friends':'multiplayer','the council’s quests':'personal quests','all terrains':'all terrain','all resources':'all terrain','your kingdom':'your realm','standard match · no quests':'classic match','with personal quests':'with quests','a place at the council':'your council chamber','four rulers. one table.':'multiplayer','edit your guest profile':'your name','create your account':'create account','lord name':'your name','waiting for the council…':'choosing…','realm updated':'tile placed','the royal emporium':'shop'
};
addPhrases(`
Auction · Build · Rule|竞拍 · 建造 · 统治|बोली · निर्माण · शासन|Puja · Construye · Gobierna|زايد · ابنِ · احكم|Enchérissez · Bâtissez · Régnez|দর দিন · গড়ুন · শাসন করুন|Dê lances · Construa · Governe|Торгуйтесь · Стройте · Правьте|Tawar · Bangun · Pimpin
Password|密码|पासवर्ड|Contraseña|كلمة المرور|Mot de passe|পাসওয়ার্ড|Senha|Пароль|Kata sandi
Password (6+ characters)|密码（至少6位）|पासवर्ड (कम से कम 6 अक्षर)|Contraseña (6 caracteres o más)|كلمة المرور (٦ أحرف فأكثر)|Mot de passe (6 caractères ou plus)|পাসওয়ার্ড (অন্তত ৬ অক্ষর)|Senha (6 caracteres ou mais)|Пароль (от 6 символов)|Kata sandi (minimal 6 karakter)
Choose your emblem|选择徽章|अपना चिह्न चुनें|Elige tu emblema|اختر شعارك|Choisissez votre emblème|প্রতীক বাছুন|Escolha seu emblema|Выберите эмблему|Pilih lambang
Original|原版|मूल|Original|الأصلي|D’origine|মূল|Original|Исходный|Asli
Match menu|对局菜单|मैच मेनू|Menú de partida|قائمة المباراة|Menu de partie|ম্যাচ মেনু|Menu da partida|Меню матча|Menu laga
No available quest|无可用任务|कोई अभियान नहीं|Sin misión disponible|لا توجد مهمة متاحة|Aucune quête disponible|কোনো অভিযান নেই|Sem missão disponível|Нет задания|Tidak ada misi
No commission selected.|尚未选择任务。|कोई अभियान नहीं चुना।|No se ha elegido misión.|لم تُختر مهمة.|Aucune quête choisie.|কোনো অভিযান নেওয়া হয়নি।|Nenhuma missão escolhida.|Задание не выбрано.|Belum memilih misi.
Online standings unavailable.|线上排名暂不可用。|ऑनलाइन रैंकिंग उपलब्ध नहीं है।|Clasificación en línea no disponible.|الترتيب عبر الإنترنت غير متاح.|Classement en ligne indisponible.|অনলাইন তালিকা এখন নেই।|Classificação online indisponível.|Сетевой рейтинг недоступен.|Peringkat daring tidak tersedia.
Frontier Camp|边境营地|सीमांत शिविर|Campamento fronterizo|مخيم الحدود|Camp frontalier|সীমান্ত শিবির|Acampamento da fronteira|Пограничный лагерь|Perkemahan perbatasan
Timber Outpost|林间哨所|वन चौकी|Puesto del bosque|مخفر الخشب|Avant-poste forestier|বনের চৌকি|Posto florestal|Лесная застава|Pos hutan
Ironhold|铁堡|लौहगढ़|Fortaleza de hierro|حصن الحديد|Fort de fer|লৌহদুর্গ|Fortaleza de ferro|Железная крепость|Benteng besi
Bronze Bastion|青铜堡垒|कांस्य गढ़|Bastión de bronce|معقل البرونز|Bastion de bronze|ব্রোঞ্জের দুর্গ|Bastião de bronze|Бронзовый бастион|Kubu perunggu
Silver Citadel|白银要塞|रजत दुर्ग|Ciudadela de plata|قلعة الفضة|Citadelle d’argent|রুপোর কেল্লা|Cidadela de prata|Серебряная цитадель|Puri perak
Golden Throne|黄金王座|स्वर्ण सिंहासन|Trono dorado|العرش الذهبي|Trône d’or|সোনার সিংহাসন|Trono dourado|Золотой трон|Takhta emas
Unranked|未定级|बिना श्रेणी|Sin rango|بدون تصنيف|Sans rang|ক্রমহীন|Sem classificação|Без ранга|Tanpa peringkat
Wooden|木级|काष्ठ|Madera|خشبي|Bois|কাঠ|Madeira|Дерево|Kayu
Bronze|青铜|कांस्य|Bronce|برونزي|Bronze|ব্রোঞ্জ|Bronze|Бронза|Perunggu
Silver|白银|रजत|Plata|فضي|Argent|রুপা|Prata|Серебро|Perak
Workshop rules|工坊规则|कार्यशाला के नियम|Reglas del taller|قواعد الورشة|Règles de l’atelier|কর্মশালার নিয়ম|Regras da oficina|Правила мастерской|Aturan bengkel
workshop.help|工坊算作每种相连资源的一块地。两块木材夹一座工坊可得 3 × 3 × 20 = 180 金。相邻工坊能延长资源组。每场有六块工坊。|कार्यशाला हर जुड़े संसाधन का एक हेक्स है। दो लकड़ी और बीच की कार्यशाला 3 × 3 × 20 = 180 देती हैं। जुड़ी कार्यशालाएँ समूह बढ़ाती हैं। हर मैच में छह हैं।|El taller cuenta como una ficha de cada recurso conectado. Madera, taller y madera dan 3 × 3 × 20 = 180. Los talleres contiguos amplían grupos. Hay seis por partida.|تُحسب الورشة خلية من كل مورد متصل بها. خشب وورشة وخشب يعطي ٣ × ٣ × ٢٠ = ١٨٠. تمدد الورش المتجاورة المجموعة. في كل مباراة ست ورش.|Un atelier compte pour chaque ressource connectée. Bois, atelier, bois donnent 3 × 3 × 20 = 180. Des ateliers voisins prolongent le groupe. Il y en a six par partie.|কর্মশালা প্রতিটি সংযুক্ত সম্পদের এক ঘর। কাঠ–কর্মশালা–কাঠ দেয় ৩ × ৩ × ২০ = ১৮০। পাশাপাশি কর্মশালা দল বাড়ায়। প্রতি ম্যাচে ছয়টি।|A oficina conta como um hexágono de cada recurso conectado. Madeira, oficina e madeira rendem 3 × 3 × 20 = 180. Oficinas vizinhas expandem o grupo. Há seis por partida.|Мастерская считается гексом каждого соединённого с ней ресурса. Древесина–мастерская–древесина дают 3 × 3 × 20 = 180. Соседние мастерские удлиняют группу. В матче их шесть.|Bengkel dihitung sebagai satu petak untuk setiap sumber daya yang terhubung. Kayu–bengkel–kayu memberi 3 × 3 × 20 = 180. Bengkel bersebelahan memperpanjang kelompok. Ada enam per laga.
`);
aliases[WORKSHOP_RULE.toLowerCase()]='workshop.help';
for(const [id,entry] of Object.entries(guideCopy))aliases[entry[2].toLowerCase()]='intro.'+id;
const objectives=new Map(QUEST_POOL.map(q=>[q.description,q]));
const questTitles=new Map(QUEST_POOL.map(q=>[q.name,q]));
function gameText(value){
  if(gameLanguage==='en'||!value)return value;
  const text=value.trim(), lower=text.toLowerCase();
  if(!text||/^[-+×\d\s/%.,·◆◇]+$/.test(text))return value;
  const direct=k=>phraseTable.get(aliases[k.toLowerCase()]||k.toLowerCase())?.[gameLanguage];
  let translated=direct(text);
  if(!translated && objectives.has(text)){
    const q=objectives.get(text);
    translated=(direct('objective.'+q.type)||text).replace('{n}',q.target).replace('{r}',direct(q.resource?RS[q.resource].n:'Matching resource')||(q.resource?RS[q.resource].n:'Matching resource'));
  }
  if(!translated && questTitles.has(text)){
    const q=questTitles.get(text),key=q.resource?RS[q.resource].n:({border:'Kingdom',workshops:'Workshop',workshopTrades:'Workshop',workshopChain:'Workshop',forgeGroup:'Workshop',linkedTrades:'Quests',score:'Gold',trades:'Quests',resources:'Your realm',group:'Matching resource',diversity:'Your realm'}[q.type]||'Quests');
    translated=(direct(key)||key)+' · '+q.target;
  }
  if(!translated){
    const timed=text.match(/^New pool in (\d+)h (\d+)m$/i),numbered=text.match(/^(Round|Portrait) (\d+)$/i),buy=text.match(/^Buy · (\d+) Gems$/i),prefix=text.match(/^([‹✓]\s*)(.+)$/),quality=text.split(' · ');
    if(timed)translated=direct('New pool in')+' '+timed[1]+':'+timed[2].padStart(2,'0');
    else if(numbered)translated=(direct(numbered[1])||direct('Avatars'))+' '+numbered[2];
    else if(buy)translated=direct('Buy')+' · '+buy[1]+' '+direct('Royal Gems');
    else if(prefix)translated=prefix[1]+(direct(prefix[2].replace(/^completed$/i,'Complete'))||prefix[2]);
    else if(quality.length>1&&quality.some(s=>direct(s)))translated=quality.map(s=>direct(s)||s).join(' · ');
  }
  return translated?value.replace(text,()=>translated):value;
}
const translatedNodes=new WeakMap(),translatedAttrs=new WeakMap();
function translateScreen(root=app){
  if(!root)return;
  const skip='.ruler-name,script,style,#defs,.road-track .waystone,.pn2 b,.oi b,.who .nm,.who>b,.who .wn>b,.kvh .nm,.oh b,.quest-owner>b,.hall-row>div>b,.lobby-seats section>b,.selection-players b,.realm-heading b,#language';
  function changeNode(n){if(!n.parentElement||n.parentElement.closest(skip))return;
    const old=translatedNodes.get(n),source=old&&n.nodeValue===old.shown?old.source:n.nodeValue,shown=gameText(source);
    if(n.nodeValue!==shown)n.nodeValue=shown;
    if(shown!==source)translatedNodes.set(n,{source,shown});else translatedNodes.delete(n);
  }
  if(root.nodeType===3){changeNode(root);return}
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode())changeNode(walker.currentNode);
  for(const el of [root,...root.querySelectorAll('[aria-label],[placeholder],[title]')]){
    if(!el.hasAttribute||el.closest(skip))continue;
    for(const attr of ['aria-label','placeholder','title']){if(!el.hasAttribute(attr))continue;const cache=translatedAttrs.get(el)||{},value=el.getAttribute(attr),source=cache[attr]?.shown===value?cache[attr].source:value,shown=gameText(source);if(value!==shown)el.setAttribute(attr,shown);cache[attr]={source,shown};translatedAttrs.set(el,cache)}
  }
}
function useLanguage(lang){
  gameLanguage=Object.hasOwn(gameLanguages,lang)?lang:'en';S.set('hxlang',gameLanguage);
  document.documentElement.lang=gameLanguage;document.documentElement.dir=gameLanguage==='ar'?'rtl':'ltr';
  translateScreen(app);if(guideDialog)translateScreen(guideDialog.layer);
}
const settingsWithoutLanguages=settingsScreen;
settingsScreen=function(){settingsWithoutLanguages();const first=app.querySelector('.theme-choice')||app.querySelector('.setr');
  const credits=app.querySelector('[data-a=credits]'),creditLine=credits?.closest('.music-credit');
  if(creditLine&&credits)creditLine.replaceWith(credits);
  app.querySelector('.credit')?.remove();
  first.insertAdjacentHTML('beforebegin','<label class="setr settings-language"><span>Language</span><select id="language">'+Object.entries(gameLanguages).map(([id,name])=>'<option value="'+id+'" '+(gameLanguage===id?'selected':'')+'>'+name+'</option>').join('')+'</select></label>');
  if(acc)app.querySelector('[data-a=sback]').insertAdjacentHTML('beforebegin','<button data-a="tutorial">'+iconSVG('knight',21)+' Learn again</button>');
  translateScreen(app);
};
app.addEventListener('change',e=>{if(e.target.id==='language')useLanguage(e.target.value)});
const languageObserver=new MutationObserver(records=>{
  if(gameLanguage==='en')return;
  for(const r of records){if(r.type==='characterData')translateScreen(r.target);else for(const n of r.addedNodes)if(n.isConnected&&(n.nodeType===1||n.nodeType===3))translateScreen(n)}
});
languageObserver.observe(app,{childList:true,subtree:true,characterData:true});
document.documentElement.lang=gameLanguage;document.documentElement.dir=gameLanguage==='ar'?'rtl':'ltr';
