/* Saints of the day, for the "Every day" mode of the Christian calendar.
 *
 * - greek / orthodox: Byzantine menologion, one main commemoration per day. Both the UGCC and
 *   the OCU (new calendar since 2023) keep the traditional day/month numbers, now on the
 *   Gregorian calendar (St Nicholas = 6 Dec). The list holds only commemorations both share.
 * - roman: General Roman Calendar memorials and feasts (days without one stay empty).
 *
 * Days that already carry a great feast are left out here (the great feast wins).
 * Format: one line per day — "day|English|Українською". Compiled from the standard
 * calendars; worth a proofread for local customs.
 */

import { easternEaster, isoDate, westernEaster } from "./church";
import type { Feast, Rite } from "./church";

const GREEK: string[] = [
  /* Jan */ `
2|St Sylvester, Pope of Rome|Св. Сильвестра, папи Римського
3|Prophet Malachi|Прор. Малахії
4|Synaxis of the Seventy Apostles|Собор 70 апостолів
7|Synaxis of St John the Baptist|Собор Івана Хрестителя
8|St George the Chozebite|Прп. Юрія Хозевіта
9|Martyr Polyeuctus|Мч. Полієвкта
10|St Gregory of Nyssa|Св. Григорія Ніського
11|St Theodosius the Great|Прп. Теодосія Великого
12|Martyr Tatiana|Мц. Тетяни
13|Martyrs Hermylus and Stratonicus|Мчч. Єрмила і Стратоніка
14|Holy Fathers slain at Sinai and Raithu|Прпп. отців, убитих на Синаї і в Раїті
15|St Paul of Thebes|Прп. Павла Тивейського
16|Chains of the Apostle Peter|Поклоніння веригам ап. Петра
17|St Anthony the Great|Прп. Антонія Великого
18|Sts Athanasius and Cyril|Свв. Атанасія і Кирила Олександрійських
19|St Macarius of Egypt|Прп. Макарія Єгипетського
20|St Euthymius the Great|Прп. Євтимія Великого
21|St Maximus the Confessor|Прп. Максима Ісповідника
22|Apostle Timothy|Ап. Тимофія
23|Hieromartyr Clement of Ancyra|Свщмч. Климента Анкирського
24|St Xenia of Rome|Прп. Ксенії Римлянки
25|St Gregory the Theologian|Св. Григорія Богослова
26|Sts Xenophon and Mary|Прп. Ксенофонта і Марії
27|Relics of St John Chrysostom|Перенесення мощей св. Івана Золотоустого
28|St Ephrem the Syrian|Прп. Єфрема Сирина
29|Relics of St Ignatius the God-bearer|Перенесення мощей свщмч. Ігнатія Богоносця
30|Three Holy Hierarchs|Трьох святителів
31|Unmercenaries Cyrus and John|Безсрібників Кира й Івана`,
  /* Feb */ `
1|Martyr Tryphon|Мч. Трифона
3|Sts Simeon and Anna|Прав. Симеона Богоприємця і прор. Анни
4|St Isidore of Pelusium|Прп. Ісидора Пилусіота
5|Martyr Agatha|Мц. Агафії
6|St Photius the Great|Св. Фотія Великого
7|St Parthenius of Lampsacus|Св. Парфенія Лампсакійського
8|Great Martyr Theodore Stratelates|Вмч. Теодора Стратилата
9|Martyr Nicephorus|Мч. Никифора
10|Hieromartyr Charalampus|Свщмч. Харлампія
11|Hieromartyr Blaise|Свщмч. Власія
12|St Meletius of Antioch|Св. Мелетія Антіохійського
13|St Martinian|Прп. Мартиніяна
14|St Cyril, teacher of the Slavs|Рівноап. Кирила, учителя слов'ян
15|Apostle Onesimus|Ап. Онисима
16|Martyr Pamphilus and companions|Мчч. Памфіла і дружини
17|Great Martyr Theodore the Recruit|Вмч. Теодора Тирона
18|St Leo, Pope of Rome|Св. Лева, папи Римського
19|Apostle Archippus|Ап. Архипа
20|St Leo of Catania|Св. Лева Катанського
21|St Timothy of Symbola|Прп. Тимотея
22|Relics of the martyrs at Eugenius|Віднайдення мощей мучеників у Євгенії
23|Hieromartyr Polycarp of Smyrna|Свщмч. Полікарпа Смирнського
24|Finding of the Head of St John|Перше і друге віднайдення глави Івана Хрестителя
25|St Tarasius of Constantinople|Св. Тарасія Царгородського
26|St Porphyrius of Gaza|Св. Порфирія Газького
27|St Procopius the Decapolite|Прп. Прокопія Декаполіта
28|St Basil the Confessor|Прп. Василія Ісповідника
29|St John Cassian|Прп. Івана Касіяна`,
  /* Mar */ `
1|Martyr Eudokia|Прпмц. Євдокії
2|Hieromartyr Theodotus|Свщмч. Теодота
3|Martyrs Eutropius, Cleonicus and Basiliscus|Мчч. Євтропія, Клеоніка і Василиска
4|St Gerasimus of the Jordan|Прп. Герасима Йорданського
5|Martyr Conon|Мч. Конона
6|42 Martyrs of Amorium|42 мучеників Аморейських
7|Hieromartyrs of Cherson|Свщмчч. Херсонських
8|St Theophylact of Nicomedia|Св. Теофілакта Никомидійського
9|Forty Martyrs of Sebaste|40 мучеників Севастійських
10|Martyr Quadratus|Мч. Кодрата
11|St Sophronius of Jerusalem|Св. Софронія Єрусалимського
12|St Theophanes the Confessor|Прп. Теофана Ісповідника
13|Relics of St Nicephorus|Перенесення мощей св. Никифора
14|St Benedict of Nursia|Прп. Венедикта Нурсійського
15|Martyr Agapius and companions|Мч. Агапія і дружини
16|Martyr Sabinus|Мч. Савина
17|St Alexis, Man of God|Прп. Олексія, чоловіка Божого
18|St Cyril of Jerusalem|Св. Кирила Єрусалимського
19|Martyrs Chrysanthus and Daria|Мчч. Хрисанта і Дарії
20|Monk-martyrs of St Sabbas|Прпмчч. отців Савської лаври
21|St James the Confessor|Прп. Якова Ісповідника
22|Hieromartyr Basil of Ancyra|Свщмч. Василія Анкирського
23|Martyr Nicon|Прпмч. Никона
24|Forefeast of the Annunciation|Передсвяття Благовіщення
26|Synaxis of Archangel Gabriel|Собор архангела Гавриїла
27|Martyr Matrona of Thessalonica|Мц. Матрони Солунської
28|St Hilarion the New|Прп. Іларіона Нового
29|Hieromartyr Mark of Arethusa|Свщмч. Марка Аретусійського
30|St John Climacus|Прп. Івана Ліствичника
31|Hieromartyr Hypatius|Свщмч. Іпатія`,
  /* Apr */ `
1|St Mary of Egypt|Прп. Марії Єгипетської
2|St Titus the Wonderworker|Прп. Тита Чудотворця
3|St Nicetas the Confessor|Прп. Никити Ісповідника
4|St Joseph the Hymnographer|Прп. Йосифа Піснописця
5|Martyrs Theodulus and Agathopus|Мчч. Теодула і Агатопода
6|St Methodius, teacher of the Slavs|Св. Методія, учителя слов'ян
7|Martyr Calliopius|Мч. Каліопія
8|Apostles Herodion and Agabus|Апп. Іродіона й Агава
9|Martyr Eupsychius|Мч. Євпсихія
10|Martyrs Terence and Pompeius|Мчч. Терентія і Помпія
11|Hieromartyr Antipas|Свщмч. Антипи
12|St Basil of Parium|Св. Василія Парійського
13|Hieromartyr Artemon|Свщмч. Артемона
14|St Martin, Pope of Rome|Св. Мартина, папи Римського
15|Apostles Aristarchus, Pudens and Trophimus|Апп. Аристарха, Пуда і Трохима
16|Martyrs Agape, Irene and Chionia|Мцц. Агапії, Ірини і Хіонії
17|Hieromartyr Simeon of Persia|Свщмч. Симеона Перського
18|St John, disciple of St Gregory|Прп. Івана, учня св. Григорія Декаполіта
19|St John of the Ancient Caves|Прп. Івана Палеолаврита
20|St Theodore Trichinas|Прп. Теодора Трихини
21|Hieromartyr Januarius|Свщмч. Януарія
22|St Theodore of Sykeon|Прп. Теодора Сикеота
23|Great Martyr George|Вмч. Юрія Переможця
24|Martyr Sabbas Stratelates|Мч. Сави Стратилата
25|Apostle and Evangelist Mark|Ап. і єв. Марка
26|Hieromartyr Basil of Amasea|Свщмч. Василія Амасійського
27|Hieromartyr Simeon, kinsman of the Lord|Свщмч. Симеона, родича Господнього
28|Apostles Jason and Sosipater|Апп. Ясона і Сосипатра
29|Nine Martyrs of Cyzicus|Дев'яти мучеників Кизицьких
30|Apostle James, son of Zebedee|Ап. Якова Зеведеєвого`,
  /* May */ `
1|Prophet Jeremiah|Прор. Єремії
2|St Athanasius the Great|Св. Атанасія Великого
3|St Theodosius of the Caves|Прп. Теодосія Печерського
4|Martyr Pelagia|Мц. Пелагії
5|Great Martyr Irene|Вмц. Ірини
6|Righteous Job|Прав. Йова Багатостраждального
7|Sign of the Cross over Jerusalem|Явлення Хреста в Єрусалимі
8|Apostle John the Theologian|Ап. і єв. Івана Богослова
9|Relics of St Nicholas|Перенесення мощей св. Миколая
10|Apostle Simon the Zealot|Ап. Симона Зилота
11|Sts Cyril and Methodius|Рівноапп. Кирила і Методія
12|St Epiphanius of Cyprus|Св. Єпифанія Кіпрського
13|Martyr Glyceria|Мц. Гликерії
14|Martyr Isidore of Chios|Мч. Ісидора Хіоського
15|St Pachomius the Great|Прп. Пахомія Великого
16|St Theodore the Sanctified|Прп. Теодора Освяченого
17|Apostles Andronicus and Junia|Апп. Андроніка і Юнії
18|Martyrs Theodotus, Peter and Dionysius|Мчч. Теодота, Петра і Діонисія
19|Hieromartyr Patrick of Prusa|Свщмч. Патрикія Прусійського
20|Martyr Thalelaeus|Мч. Талалея
21|Sts Constantine and Helen|Рівноапп. Костянтина і Олени
22|Martyr Basiliscus|Мч. Василиска
23|St Michael the Confessor|Св. Михаїла Ісповідника
24|St Simeon of the Wonderful Mountain|Прп. Симеона Дивногорця
25|Third Finding of the Head of St John|Третє віднайдення глави Івана Хрестителя
26|Apostle Carpus|Ап. Карпа
27|Hieromartyr Therapon|Свщмч. Терапонта
28|St Nicetas of Chalcedon|Св. Никити Халкидонського
29|Martyr Theodosia|Прпмц. Теодосії
30|St Isaac of Dalmatia|Прп. Ісаакія Далматського
31|Apostle Hermas|Ап. Єрма`,
  /* Jun */ `
1|Martyr Justin the Philosopher|Мч. Юстина Філософа
2|St Nicephorus the Confessor|Св. Никифора Ісповідника
3|Martyr Lucillian|Мч. Лукиліяна
4|St Metrophanes of Constantinople|Св. Митрофана Царгородського
5|Hieromartyr Dorotheus of Tyre|Свщмч. Доротея Тирського
6|St Bessarion|Прп. Висаріона
7|Hieromartyr Theodotus of Ancyra|Свщмч. Теодота Анкирського
8|Relics of St Theodore Stratelates|Перенесення мощей вмч. Теодора Стратилата
9|St Cyril of Alexandria|Св. Кирила Олександрійського
10|Hieromartyr Timothy of Prusa|Свщмч. Тимотея Прусійського
11|Apostles Bartholomew and Barnabas|Апп. Вартоломея і Варнави
12|St Onuphrius the Great|Прп. Онуфрія Великого
13|Martyr Aquilina|Мц. Акилини
14|Prophet Elisha|Прор. Єлисея
15|Prophet Amos|Прор. Амоса
16|St Tychon of Amathus|Св. Тихона Амафунтського
17|Martyrs Manuel, Sabel and Ismael|Мчч. Мануїла, Савела та Ізмаїла
18|Martyr Leontius|Мч. Леонтія
19|Apostle Jude, brother of the Lord|Ап. Юди, брата Господнього
20|Hieromartyr Methodius of Patara|Свщмч. Методія Патарського
21|Martyr Julian of Tarsus|Мч. Юліяна Тарсійського
22|Hieromartyr Eusebius of Samosata|Свщмч. Євсевія Самосатського
23|Martyr Agrippina|Мц. Агрипини
25|Martyr Febronia|Прпмц. Февронії
26|St David of Thessalonica|Прп. Давида Солунського
27|St Sampson the Hospitable|Прп. Сампсона Странноприїмця
28|Relics of Sts Cyrus and John|Перенесення мощей безсрібників Кира й Івана
30|Synaxis of the Twelve Apostles|Собор 12 апостолів`,
  /* Jul */ `
1|Unmercenaries Cosmas and Damian|Безсрібників Козьми і Дам'яна Римських
2|Robe of the Theotokos|Положення ризи Богородиці
3|Martyr Hyacinth|Мч. Якинта
4|St Andrew of Crete|Св. Андрія Критського
5|St Athanasius of Athos|Прп. Атанасія Афонського
6|St Sisoes the Great|Прп. Сисоя Великого
7|Great Martyr Kyriake|Вмц. Неділі (Киріякії)
8|Great Martyr Procopius|Вмч. Прокопія
9|Hieromartyr Pancratius|Свщмч. Панкратія
10|St Anthony of the Caves|Прп. Антонія Печерського
11|St Olga, Equal-to-the-Apostles|Рівноап. Ольги
12|Martyrs Proclus and Hilary|Мчч. Прокла та Іларія
13|Synaxis of Archangel Gabriel|Собор архангела Гавриїла
14|Apostle Aquila|Ап. Акили
15|St Volodymyr the Great|Рівноап. Володимира Великого
16|Hieromartyr Athenogenes|Свщмч. Атиногена
17|Great Martyr Marina|Вмц. Марини
18|Martyr Emilian|Мч. Еміліяна
19|St Macrina|Прп. Макрини
20|Prophet Elijah|Прор. Іллі
21|Sts Simeon and John|Прпп. Симеона та Івана
22|St Mary Magdalene|Мироносиці Марії Магдалини
23|Martyrs Trophimus and Theophilus|Мчч. Трохима і Теофіла
24|Martyrs Borys and Hlib|Мчч. Бориса і Гліба
25|Dormition of St Anna|Успення прав. Анни
26|Hieromartyr Hermolaus|Свщмч. Єрмолая
27|Great Martyr Panteleimon|Вмч. Пантелеймона
28|Apostles Prochorus and Nicanor|Апп. Прохора, Никанора, Тимона і Пармена
29|Martyr Callinicus|Мч. Калиника
30|Apostles Silas and Silvanus|Апп. Сили і Силуана
31|Righteous Eudocimus|Прав. Євдокима`,
  /* Aug */ `
1|Procession of the Holy Cross; Maccabees|Винесення Чесного Хреста; Маккавеїв
2|Relics of Protomartyr Stephen|Перенесення мощей первомч. Стефана
3|Sts Isaac, Dalmatus and Faustus|Прпп. Ісаакія, Далмата і Фавста
4|Seven Youths of Ephesus|Семи отроків Ефеських
5|Forefeast of the Transfiguration|Передсвяття Преображення
7|Martyr Dometius|Прпмч. Дометія
8|St Emilian the Confessor|Св. Еміліяна Ісповідника
9|Apostle Matthias|Ап. Матія
10|Martyr Lawrence|Мч. Лаврентія
11|Martyr Euplus|Мч. Евпла
12|Martyrs Photius and Anicetus|Мчч. Фотія і Аникити
13|Relics of St Maximus the Confessor|Перенесення мощей прп. Максима Ісповідника
14|Prophet Micah|Прор. Міхея
16|Image Not Made by Hands|Нерукотворного Образу
17|Martyr Myron|Мч. Мирона
18|Martyrs Florus and Laurus|Мчч. Флора і Лавра
19|Martyr Andrew Stratelates|Мч. Андрія Стратилата
20|Prophet Samuel|Прор. Самуїла
21|Apostle Thaddeus|Ап. Тадея
22|Martyr Agathonicus|Мч. Агатоника
23|Martyr Lupus|Мч. Лупа
24|Hieromartyr Eutyches|Свщмч. Євтихія
25|Relics of Apostle Bartholomew|Перенесення мощей ап. Вартоломея
26|Martyrs Adrian and Natalia|Мчч. Адріяна і Наталії
27|St Pimen the Great|Прп. Пимена Великого
28|St Moses the Ethiopian|Прп. Мойсея Мурина
30|Sts Alexander, John and Paul|Свв. Олександра, Івана і Павла
31|Sash of the Theotokos|Положення пояса Богородиці`,
  /* Sep */ `
1|Church New Year; St Simeon the Stylite|Початок церковного року; прп. Симеона Стовпника
2|Martyr Mamas|Мч. Маманта
3|Hieromartyr Anthimus|Свщмч. Антима
4|Hieromartyr Babylas|Свщмч. Вавили
5|Prophet Zechariah and St Elizabeth|Прор. Захарії і прав. Єлисавети
6|Miracle of Archangel Michael|Чудо архангела Михаїла в Хонах
7|Martyr Sozon|Мч. Созонта
9|Righteous Joachim and Anna|Прав. Йоакима і Анни
10|Martyrs Menodora, Metrodora and Nymphodora|Мцц. Минодори, Митродори і Німфодори
11|St Theodora of Alexandria|Прп. Теодори Олександрійської
12|Hieromartyr Autonomus|Свщмч. Автонома
13|Dedication of the Church of the Resurrection|Оновлення храму Воскресіння
15|Great Martyr Nicetas|Вмч. Никити
16|Great Martyr Euphemia|Вмц. Євфимії
17|Martyrs Sophia, Faith, Hope and Love|Мцц. Віри, Надії, Любові та матері їх Софії
18|St Eumenius of Gortyna|Св. Євменія Гортинського
19|Martyrs Trophimus, Sabbatius and Dorymedon|Мчч. Трохима, Саватія і Доримедонта
20|Great Martyr Eustathius|Вмч. Євстахія
21|Apostle Quadratus|Ап. Кодрата
22|Hieromartyr Phocas|Свщмч. Фоки
23|Conception of St John the Baptist|Зачаття Івана Хрестителя
24|Protomartyr Thecla|Первомц. Теклі
25|St Euphrosyne of Alexandria|Прп. Євфросинії
26|Repose of Apostle John the Theologian|Преставлення ап. Івана Богослова
27|Martyr Callistratus|Мч. Каллистрата
28|St Chariton the Confessor|Прп. Харитона Ісповідника
29|St Cyriacus the Anchorite|Прп. Киріяка Відлюдника
30|Hieromartyr Gregory of Armenia|Свщмч. Григорія Вірменського`,
  /* Oct */ `
2|Hieromartyr Cyprian and Martyr Justina|Свщмч. Кипріяна і мц. Юстини
3|Hieromartyr Dionysius the Areopagite|Свщмч. Діонисія Ареопагіта
4|Hieromartyr Hierotheus|Свщмч. Ієротея
5|Martyr Charitina|Мц. Харитини
6|Apostle Thomas|Ап. Томи
7|Martyrs Sergius and Bacchus|Мчч. Сергія і Вакха
8|St Pelagia|Прп. Пелагії
9|Apostle James, son of Alphaeus|Ап. Якова Алфеєвого
10|Martyrs Eulampius and Eulampia|Мчч. Євлампія і Євлампії
11|Apostle Philip of the Seven Deacons|Ап. Филипа, одного з семи дияконів
12|Martyrs Probus, Tarachus and Andronicus|Мчч. Прова, Тараха і Андроніка
13|Martyrs Carpus and Papylus|Мчч. Карпа і Папила
14|St Paraskeva|Прп. Параскеви
15|Hieromartyr Lucian|Свщмч. Лукіяна
16|Martyr Longinus the Centurion|Мч. Лонгина сотника
17|Prophet Hosea|Прор. Осії
18|Apostle and Evangelist Luke|Ап. і єв. Луки
19|Prophet Joel|Прор. Йоіла
20|Great Martyr Artemius|Вмч. Артемія
21|St Hilarion the Great|Прп. Іларіона Великого
22|St Abercius|Рівноап. Аверкія
23|Apostle James, brother of the Lord|Ап. Якова, брата Господнього
24|Martyr Arethas|Мч. Арети
25|Martyrs Marcian and Martyrius|Мчч. Маркіяна і Мартирія
26|Great Martyr Demetrius|Вмч. Димитрія Мироточивого
27|Martyr Nestor|Мч. Нестора
28|Martyr Paraskeva|Мц. Параскеви
29|Martyr Anastasia of Rome|Прпмц. Анастасії Римлянки
30|Martyrs Zenobius and Zenobia|Мчч. Зиновія і Зиновії
31|Apostles Stachys and Amplias|Апп. Стахія, Амплія та інших`,
  /* Nov */ `
1|Unmercenaries Cosmas and Damian|Безсрібників Козьми і Дам'яна
2|Martyrs Acindynus and Pegasius|Мчч. Акиндина, Пигасія та інших
3|Martyrs Acepsimas, Joseph and Aithalas|Мчч. Акепсима, Йосифа та Айтала
4|St Joannicius the Great|Прп. Йоаникія Великого
5|Martyrs Galaction and Episteme|Мчч. Галактіона і Епістимії
6|St Paul the Confessor|Св. Павла Ісповідника
7|33 Martyrs of Melitene|33 мучеників Мелітинських
8|Synaxis of Archangel Michael|Собор архистратига Михаїла
9|Martyrs Onesiphorus and Porphyrius|Мчч. Онисифора і Порфирія
10|Apostles Erastus and Olympas|Апп. Ераста, Олімпа та інших
11|Great Martyr Menas; St Theodore the Studite|Вмч. Мини; прп. Теодора Студита
12|St John the Merciful|Св. Івана Милостивого
13|St John Chrysostom|Св. Івана Золотоустого
14|Apostle Philip|Ап. Филипа
15|Martyrs Gurias, Samonas and Abibus|Мчч. Гурія, Самона і Авива
16|Apostle and Evangelist Matthew|Ап. і єв. Матея
17|St Gregory the Wonderworker|Св. Григорія Чудотворця
18|Martyrs Plato and Roman|Мчч. Платона і Романа
19|Prophet Obadiah|Прор. Авдія
20|Forefeast of the Entry|Передсвяття Введення
22|Apostle Philemon|Ап. Филимона
23|St Amphilochius of Iconium|Св. Амфілохія Іконійського
24|Great Martyr Catherine|Вмц. Катерини
25|Hieromartyr Clement of Rome|Свщмч. Климента, папи Римського
26|St Alypius the Stylite|Прп. Алипія Стовпника
27|Great Martyr James the Persian|Вмч. Якова Перського
28|Martyr Stephen the New|Прпмч. Стефана Нового
29|Martyr Paramon|Мч. Парамона
30|Apostle Andrew the First-Called|Ап. Андрія Первозванного`,
  /* Dec */ `
1|Prophet Nahum|Прор. Наума
2|Prophet Habakkuk|Прор. Авакума
3|Prophet Zephaniah|Прор. Софонії
4|Great Martyr Barbara|Вмц. Варвари
5|St Sabbas the Sanctified|Прп. Сави Освяченого
7|St Ambrose of Milan|Св. Амвросія Медіоланського
8|St Patapius|Прп. Патапія
9|Conception of the Theotokos by St Anna|Зачаття св. Анною Пресвятої Богородиці
10|Martyrs Menas, Hermogenes and Eugraphus|Мчч. Мини, Єрмогена і Євграфа
11|St Daniel the Stylite|Прп. Данила Стовпника
12|St Spyridon|Св. Спиридона Тримифунтського
13|Martyrs Eustratius and companions|Мчч. Євстратія та інших
14|Martyrs Thyrsus, Leucius and Callinicus|Мчч. Тирса, Левкія і Калиника
15|Hieromartyr Eleutherius|Свщмч. Елевтерія
16|Prophet Haggai|Прор. Аггея
17|Prophet Daniel and the Three Youths|Прор. Даниїла і трьох отроків
18|Martyr Sebastian|Мч. Севастіяна і дружини
19|Martyr Boniface|Мч. Боніфатія
20|Hieromartyr Ignatius the God-bearer|Свщмч. Ігнатія Богоносця
21|Martyr Juliana|Мц. Юліянії
22|Great Martyr Anastasia|Вмц. Анастасії Узорішительки
23|Ten Martyrs of Crete|Десяти мучеників Критських
26|Synaxis of the Theotokos|Собор Пресвятої Богородиці
27|Protomartyr Stephen|Первомч. Стефана
28|20,000 Martyrs of Nicomedia|20 000 мучеників Никомидійських
29|Holy Innocents|14 000 немовлят, убитих Іродом
30|Martyr Anysia|Мц. Анисії
31|St Melania the Younger|Прп. Меланії Римлянки`,
];

const ROMAN: string[] = [
  /* Jan */ `
2|Sts Basil the Great and Gregory Nazianzen|Свв. Василія Великого і Григорія Назіанзина
3|Most Holy Name of Jesus|Найсвятішого Імені Ісуса
7|St Raymond of Penyafort|Св. Раймунда з Пеньяфорту
13|St Hilary of Poitiers|Св. Іларія з Пуатьє
17|St Anthony, Abbot|Св. Антонія, абата
20|Sts Fabian and Sebastian|Свв. Фабіяна і Севастіяна
21|St Agnes|Св. Агнеси
22|St Vincent, deacon|Св. Вікентія, диякона
24|St Francis de Sales|Св. Франциска Салезького
25|Conversion of St Paul|Навернення св. Павла
26|Sts Timothy and Titus|Свв. Тимофія і Тита
27|St Angela Merici|Св. Анджели Мерічі
28|St Thomas Aquinas|Св. Томи Аквінського
31|St John Bosco|Св. Івана Боско`,
  /* Feb */ `
3|St Blaise|Св. Власія
5|St Agatha|Св. Агати
6|St Paul Miki and companions|Св. Павла Мікі і товаришів
8|St Josephine Bakhita|Св. Жозефіни Бахіти
10|St Scholastica|Св. Схоластики
11|Our Lady of Lourdes|Богородиці з Лурду
14|Sts Cyril and Methodius|Свв. Кирила і Методія
17|Seven Holy Founders of the Servites|Сімох святих засновників сервітів
21|St Peter Damian|Св. Петра Даміані
22|Chair of St Peter|Катедри св. ап. Петра
23|St Polycarp|Св. Полікарпа`,
  /* Mar */ `
4|St Casimir|Св. Казимира
7|Sts Perpetua and Felicity|Свв. Перпетуї і Фелицити
8|St John of God|Св. Івана Божого
9|St Frances of Rome|Св. Франциски Римської
17|St Patrick|Св. Патрика
18|St Cyril of Jerusalem|Св. Кирила Єрусалимського
23|St Turibius of Mogrovejo|Св. Турибія з Монгровехо`,
  /* Apr */ `
2|St Francis of Paola|Св. Франциска з Паоли
4|St Isidore|Св. Ісидора
5|St Vincent Ferrer|Св. Вікентія Феррера
7|St John Baptist de la Salle|Св. Івана Хрестителя де ла Саль
11|St Stanislaus|Св. Станіслава
13|St Martin I|Св. Мартина I, папи
21|St Anselm|Св. Ансельма
23|St George; St Adalbert|Св. Юрія; св. Войцеха
24|St Fidelis of Sigmaringen|Св. Фіделя з Зігмарінгена
25|St Mark the Evangelist|Св. Марка, євангелиста
28|St Peter Chanel|Св. Петра Шанеля
29|St Catherine of Siena|Св. Катерини Сієнської
30|St Pius V|Св. Пія V`,
  /* May */ `
1|St Joseph the Worker|Св. Йосифа Робітника
2|St Athanasius|Св. Атанасія
3|Sts Philip and James|Свв. апп. Пилипа і Якова
10|St John of Avila|Св. Івана з Авіли
12|Sts Nereus and Achilleus; St Pancras|Свв. Нерея і Ахілея; св. Панкратія
13|Our Lady of Fatima|Богородиці Фатімської
14|St Matthias|Св. Матія, апостола
18|St John I|Св. Івана I, папи
20|St Bernardine of Siena|Св. Бернардина Сієнського
21|St Christopher Magallanes and companions|Св. Христофора Магальянеса і товаришів
22|St Rita of Cascia|Св. Рити з Каскії
25|St Bede the Venerable|Св. Беди Преподобного
26|St Philip Neri|Св. Филипа Нері
27|St Augustine of Canterbury|Св. Августина Кентерберійського
29|St Paul VI|Св. Павла VI
31|Visitation of the Blessed Virgin Mary|Відвідини Пресвятої Діви Марії`,
  /* Jun */ `
1|St Justin|Св. Юстина
2|Sts Marcellinus and Peter|Свв. Марцеліна і Петра
3|St Charles Lwanga and companions|Св. Карла Лванги і товаришів
5|St Boniface|Св. Боніфація
6|St Norbert|Св. Норберта
9|St Ephrem|Св. Єфрема
11|St Barnabas|Св. Варнави, апостола
13|St Anthony of Padua|Св. Антонія Падуанського
19|St Romuald|Св. Ромуальда
21|St Aloysius Gonzaga|Св. Алоїзія Гонзаги
22|Sts John Fisher and Thomas More|Свв. Івана Фішера і Томаса Мора
27|St Cyril of Alexandria|Св. Кирила Олександрійського
28|St Irenaeus|Св. Іринея
30|First Martyrs of Rome|Перших мучеників Римської Церкви`,
  /* Jul */ `
3|St Thomas the Apostle|Св. Томи, апостола
4|St Elizabeth of Portugal|Св. Єлизавети Португальської
5|St Anthony Zaccaria|Св. Антонія Марії Захарії
6|St Maria Goretti|Св. Марії Горетті
9|St Augustine Zhao Rong and companions|Св. Августина Чжао Жуна і товаришів
11|St Benedict|Св. Бенедикта
13|St Henry|Св. Генрика
14|St Camillus de Lellis|Св. Камілла де Лелліса
15|St Bonaventure|Св. Бонавентури
16|Our Lady of Mount Carmel|Богородиці з гори Кармель
20|St Apollinaris|Св. Аполлінарія
21|St Lawrence of Brindisi|Св. Лаврентія з Бриндізі
22|St Mary Magdalene|Св. Марії Магдалини
23|St Bridget|Св. Бригіди
24|St Sharbel Makhluf|Св. Шарбеля Махлуфа
25|St James the Apostle|Св. Якова, апостола
26|Sts Joachim and Anne|Свв. Йоакима і Анни
29|Sts Martha, Mary and Lazarus|Свв. Марти, Марії і Лазаря
30|St Peter Chrysologus|Св. Петра Хризолога
31|St Ignatius of Loyola|Св. Ігнатія Лойоли`,
  /* Aug */ `
1|St Alphonsus Liguori|Св. Альфонса Лігуорі
2|St Eusebius of Vercelli|Св. Євсевія з Верчеллі
4|St John Vianney|Св. Івана Віанея
5|Dedication of St Mary Major|Посвячення базиліки Санта-Марія-Маджоре
7|Sts Sixtus II and companions; St Cajetan|Свв. Сикста II і товаришів; св. Кайетана
8|St Dominic|Св. Домініка
9|St Teresa Benedicta of the Cross|Св. Терези Бенедикти від Хреста
10|St Lawrence|Св. Лаврентія
11|St Clare|Св. Клари
12|St Jane Frances de Chantal|Св. Іванни Франциски де Шанталь
13|Sts Pontian and Hippolytus|Свв. Понтіяна та Іполита
14|St Maximilian Kolbe|Св. Максиміліана Кольбе
16|St Stephen of Hungary|Св. Стефана Угорського
19|St John Eudes|Св. Івана Еда
20|St Bernard|Св. Бернарда
21|St Pius X|Св. Пія X
22|Queenship of Mary|Пресвятої Діви Марії Цариці
23|St Rose of Lima|Св. Рози з Ліми
24|St Bartholomew the Apostle|Св. Варфоломія, апостола
25|St Louis; St Joseph Calasanz|Св. Людовика; св. Йосифа Каласанція
27|St Monica|Св. Моніки
28|St Augustine|Св. Августина
29|Passion of St John the Baptist|Страждання св. Івана Хрестителя`,
  /* Sep */ `
3|St Gregory the Great|Св. Григорія Великого
9|St Peter Claver|Св. Петра Клавера
12|Most Holy Name of Mary|Найсвятішого Імені Марії
13|St John Chrysostom|Св. Івана Золотоустого
15|Our Lady of Sorrows|Богородиці Скорботної
16|Sts Cornelius and Cyprian|Свв. Корнилія і Кипріяна
17|St Robert Bellarmine|Св. Роберта Беллярміна
19|St Januarius|Св. Януарія
20|Sts Andrew Kim Taegon and companions|Свв. Андрія Кім Тегона і товаришів
21|St Matthew the Evangelist|Св. Матея, апостола і євангелиста
23|St Pius of Pietrelcina|Св. Пія з П'єтрельчіни
26|Sts Cosmas and Damian|Свв. Козьми і Даміана
27|St Vincent de Paul|Св. Вікентія де Поля
28|St Wenceslaus|Св. Вацлава
29|Sts Michael, Gabriel and Raphael|Свв. архангелів Михаїла, Гавриїла і Рафаїла
30|St Jerome|Св. Єроніма`,
  /* Oct */ `
1|St Thérèse of the Child Jesus|Св. Терези від Дитятка Ісуса
2|Holy Guardian Angels|Святих Ангелів-Хоронителів
4|St Francis of Assisi|Св. Франциска Ассизького
5|St Faustina Kowalska|Св. Фаустини Ковальської
6|St Bruno|Св. Бруно
7|Our Lady of the Rosary|Богородиці Розарію
9|St Denis and companions|Св. Діонісія і товаришів
11|St John XXIII|Св. Івана XXIII
14|St Callistus I|Св. Калікста I
15|St Teresa of Avila|Св. Терези Авільської
16|St Hedwig|Св. Ядвіги
17|St Ignatius of Antioch|Св. Ігнатія Антіохійського
18|St Luke the Evangelist|Св. Луки, євангелиста
19|Sts John de Brébeuf and Isaac Jogues|Свв. Івана де Бребефа та Ісаака Жога
22|St John Paul II|Св. Івана Павла II
23|St John of Capistrano|Св. Івана Капістрана
24|St Anthony Mary Claret|Св. Антонія Марії Кларета
28|Sts Simon and Jude|Свв. апп. Симона і Юди`,
  /* Nov */ `
3|St Martin de Porres|Св. Мартина де Поррес
4|St Charles Borromeo|Св. Карла Борромео
9|Dedication of the Lateran Basilica|Посвячення Латеранської базиліки
10|St Leo the Great|Св. Лева Великого
11|St Martin of Tours|Св. Мартина Турського
12|St Josaphat|Св. Йосафата Кунцевича
15|St Albert the Great|Св. Альберта Великого
16|St Margaret of Scotland|Св. Маргарити Шотландської
17|St Elizabeth of Hungary|Св. Єлизавети Угорської
18|Dedication of the Basilicas of Sts Peter and Paul|Посвячення базилік свв. Петра і Павла
21|Presentation of the Blessed Virgin Mary|Введення в храм Пресвятої Діви Марії
22|St Cecilia|Св. Цецилії
23|St Clement I|Св. Климента I
24|St Andrew Dũng-Lạc and companions|Св. Андрія Зунг Лака і товаришів
25|St Catherine of Alexandria|Св. Катерини Олександрійської
30|St Andrew the Apostle|Св. Андрія, апостола`,
  /* Dec */ `
3|St Francis Xavier|Св. Франциска Ксаверія
4|St John Damascene|Св. Івана Дамаскина
6|St Nicholas|Св. Миколая
7|St Ambrose|Св. Амвросія
9|St Juan Diego|Св. Хуана Дієго
10|Our Lady of Loreto|Богородиці Лоретської
11|St Damasus I|Св. Дамаса I
12|Our Lady of Guadalupe|Богородиці Гваделупської
13|St Lucy|Св. Луції
14|St John of the Cross|Св. Івана від Хреста
21|St Peter Canisius|Св. Петра Канізія
23|St John of Kanty|Св. Івана з Кенти
27|St John the Apostle|Св. Івана, апостола і євангелиста
28|Holy Innocents|Святих Невинних Дітей
29|St Thomas Becket|Св. Томи Беккета
31|St Sylvester I|Св. Сильвестра I`,
];

function parse(months: string[]) {
  return months.map(block => {
    const map = new Map<number, [string, string]>();
    for (const line of block.trim().split("\n")) {
      const [d, en, uk] = line.split("|");
      map.set(+d, [en.trim(), uk.trim()]);
    }
    return map;
  });
}
let cache: Record<string, Map<number, [string, string]>[]> | null = null;
const data = () => (cache ??= { greek: parse(GREEK), roman: parse(ROMAN) });

const D = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const add = (d: Date, days: number) => new Date(d.getTime() + days * 86400000);

/** Saints of the day for a year (excluding days already taken by great feasts). */
export function dailySaints(year: number, rite: Rite, lang: string, taken: Set<string>): Feast[] {
  if (rite === "none") return [];
  const months = data()[rite === "roman" ? "roman" : "greek"];
  const pick = (v: [string, string]) => (lang.startsWith("uk") ? v[1] : v[0]);
  const out: Feast[] = [];
  months.forEach((map, mi) => {
    for (const [day, names] of map) {
      const dt = D(year, mi + 1, day);
      if (dt.getUTCMonth() !== mi) continue; // 29 Feb in a common year
      const ds = isoDate(dt);
      if (!taken.has(ds)) out.push({ date: ds, name: pick(names), kind: "saint" });
    }
  });
  // Movable commemorations tied to Easter.
  if (rite === "roman") {
    const E = westernEaster(year);
    const movable: [Date, [string, string]][] = [
      [add(E, 50), ["Mary, Mother of the Church", "Пресвятої Діви Марії, Матері Церкви"]],
      [add(E, 69), ["Immaculate Heart of Mary", "Непорочного Серця Пресвятої Діви Марії"]],
    ];
    for (const [dt, n] of movable) {
      const ds = isoDate(dt);
      if (taken.has(ds)) continue;
      const i = out.findIndex(f => f.date === ds);
      const f: Feast = { date: ds, name: pick(n), kind: "saint" };
      if (i >= 0) out[i] = f; else out.push(f);
    }
  } else {
    const P = easternEaster(year);
    const movable: [Date, [string, string]][] = [
      [add(P, 56), ["All Saints", "Неділя всіх святих"]],
      [add(P, 24), ["Mid-Pentecost", "Преполовення П'ятдесятниці"]],
      [add(P, 7), ["Thomas Sunday", "Томина неділя"]],
    ];
    for (const [dt, n] of movable) {
      const ds = isoDate(dt);
      if (taken.has(ds)) continue;
      const i = out.findIndex(f => f.date === ds);
      const f: Feast = { date: ds, name: pick(n), kind: "saint" };
      if (i >= 0) out[i] = f; else out.push(f);
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
