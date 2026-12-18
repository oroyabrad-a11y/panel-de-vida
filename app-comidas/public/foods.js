// Valores aproximados por 100 g (o 100 ml), basados en tablas nutricionales comunes
// (USDA y Tablas Peruanas de Composición de Alimentos). Columnas:
// categoría | nombre | kcal | proteína | carbohidratos | grasa | fibra | azúcar | sodio(mg) | unidades "nombre:gramos"
window.FOOD_DB = `
Proteínas|Huevo entero|143|12.6|0.7|9.5|0|0.4|142|unidad:50
Proteínas|Clara de huevo|52|10.9|0.7|0.2|0|0.7|166|unidad:33
Proteínas|Pechuga de pollo|165|31|0|3.6|0|0|74|filete:150,palma:120
Proteínas|Pollo pierna sin piel|175|27|0|7|0|0|90|presa:120
Proteínas|Pollo con piel (presa)|239|27|0|14|0|0|82|presa:150
Proteínas|Bistec de res magro|190|29|0|8|0|0|60|bistec:120
Proteínas|Carne molida de res|217|26|0|12|0|0|76|porción:100
Proteínas|Lomo de cerdo|200|28|0|9|0|0|60|porción:120
Proteínas|Hígado de res|175|27|5|5|0|0|79|porción:100
Proteínas|Bonito|140|25|0|4.5|0|0|50|filete:150
Proteínas|Jurel|150|23|0|6|0|0|80|filete:150
Proteínas|Caballa|205|24|0|12|0|0|90|filete:150
Proteínas|Tilapia|128|26|0|2.7|0|0|56|filete:150
Proteínas|Merluza|90|19|0|1.3|0|0|90|filete:150
Proteínas|Atún en agua|116|26|0|1|0|0|320|lata:120
Proteínas|Atún en aceite|198|29|0|8|0|0|350|lata:120
Proteínas|Sardinas en salsa de tomate|160|17|2|9|0|1|400|lata:125
Proteínas|Langostinos|99|24|0.2|0.3|0|0|111|porción:100
Proteínas|Jamón de pavo|110|18|3|3|0|2|1000|tajada:20
Proteínas|Salchicha de pollo|230|12|4|18|0|1|900|unidad:45
Proteínas|Tofu|76|8|1.9|4.8|0.3|0.6|7|porción:100
Proteínas|Proteína en polvo (whey)|400|80|8|6|0|5|200|scoop:30
Lácteos|Leche entera|61|3.2|4.8|3.3|0|5|43|vaso:240
Lácteos|Leche descremada|34|3.4|5|0.1|0|5|42|vaso:240
Lácteos|Leche evaporada light|78|7|10|1|0|10|110|cucharada:15,taza:250
Lácteos|Yogur griego natural|59|10|3.6|0.4|0|3.2|36|pote:170
Lácteos|Yogur bebible con azúcar|85|3|14|1.5|0|13|45|vaso:200
Lácteos|Queso fresco|264|17|3|21|0|3|600|tajada:30
Lácteos|Queso mozzarella|280|28|3|17|0|1|630|tajada:20
Carbohidratos|Arroz blanco cocido|130|2.7|28|0.3|0.4|0.1|1|taza:160,cucharón:100
Carbohidratos|Arroz integral cocido|123|2.7|25.6|1|1.6|0.2|4|taza:160
Carbohidratos|Papa blanca sancochada|87|1.9|20|0.1|1.8|0.9|4|unidad:150
Carbohidratos|Papa amarilla sancochada|97|2|22|0.2|2|1|4|unidad:120
Carbohidratos|Papas fritas|312|3.4|41|15|3.8|0.3|210|porción:120
Carbohidratos|Camote sancochado|76|1.4|17.7|0.1|2.5|5.7|27|unidad:150
Carbohidratos|Yuca sancochada|160|1.4|38|0.3|1.8|1.7|14|trozo:100
Carbohidratos|Choclo sancochado|96|3.4|21|1.5|2.4|4.5|1|mazorca:150,medio choclo:75
Carbohidratos|Quinua cocida|120|4.4|21.3|1.9|2.8|0.9|7|taza:185
Carbohidratos|Avena en hojuelas|379|13|68|6.5|10|1|6|media taza:40,cucharada:10
Carbohidratos|Fideos cocidos|158|5.8|31|0.9|1.8|0.6|1|taza:140
Carbohidratos|Pan francés|290|9|57|2.5|2.4|3|560|unidad:35
Carbohidratos|Pan integral de molde|250|12|43|3.5|6|5|450|tajada:30
Carbohidratos|Pan de molde blanco|265|9|49|3.2|2.7|5|490|tajada:28
Carbohidratos|Tortilla de trigo|300|8|50|8|3|2|600|unidad:45
Carbohidratos|Galletas de soda|420|9|70|11|2.5|3|800|paquete:34
Carbohidratos|Cancha serrana|420|8|70|12|7|1|300|puñado:30
Menestras|Lentejas cocidas|116|9|20|0.4|7.9|1.8|2|taza:200
Menestras|Frejol canario cocido|125|8.5|22|0.5|7|0.3|2|taza:180
Menestras|Garbanzos cocidos|164|8.9|27|2.6|7.6|4.8|7|taza:165
Menestras|Pallares cocidos|115|7.8|21|0.4|7|2.9|2|taza:180
Frutas|Plátano|89|1.1|23|0.3|2.6|12|1|unidad:120
Frutas|Manzana|52|0.3|14|0.2|2.4|10|1|unidad:180
Frutas|Naranja|47|0.9|12|0.1|2.4|9|0|unidad:150
Frutas|Mandarina|53|0.8|13.3|0.3|1.8|10.6|2|unidad:90
Frutas|Papaya|43|0.5|11|0.3|1.7|8|8|taza:145
Frutas|Piña|50|0.5|13|0.1|1.4|10|1|taza:165
Frutas|Mango|60|0.8|15|0.4|1.6|13.7|1|unidad:200
Frutas|Fresas|32|0.7|7.7|0.3|2|4.9|1|taza:150
Frutas|Uvas|69|0.7|18|0.2|0.9|15.5|2|taza:150
Frutas|Sandía|30|0.6|7.6|0.2|0.4|6.2|1|tajada:280
Frutas|Granadilla|97|2.2|23|0.7|10|11|28|unidad:90
Frutas|Aguaymanto|53|1.9|11|0.7|4.9|9|1|taza:140
Frutas|Palta|160|2|8.5|14.7|6.7|0.7|7|un cuarto:50,unidad:200
Verduras|Lechuga|15|1.4|2.9|0.2|1.3|0.8|28|taza:50
Verduras|Tomate|18|0.9|3.9|0.2|1.2|2.6|5|unidad:120
Verduras|Cebolla|40|1.1|9.3|0.1|1.7|4.2|4|unidad:110
Verduras|Pepino|15|0.7|3.6|0.1|0.5|1.7|2|unidad:200
Verduras|Zanahoria|41|0.9|9.6|0.2|2.8|4.7|69|unidad:60
Verduras|Brócoli|35|2.4|7.2|0.4|3.3|1.4|41|taza:90
Verduras|Espinaca|23|2.9|3.6|0.4|2.2|0.4|79|taza:30
Verduras|Vainitas|31|1.8|7|0.2|2.7|3.3|6|taza:100
Verduras|Zapallo|26|1|6.5|0.1|0.5|2.8|1|taza:120
Verduras|Pimiento|26|1|6|0.3|2|4.2|4|unidad:120
Verduras|Ensalada mixta|18|0.9|3.5|0.2|1.2|2|10|plato:150
Verduras|Verduras salteadas|65|2|7|3.5|2.5|3|150|plato:200
Grasas|Aceite vegetal|884|0|0|100|0|0|0|cucharada:13,cucharadita:5
Grasas|Aceite de oliva|884|0|0|100|0|0|2|cucharada:13,cucharadita:5
Grasas|Mantequilla|717|0.9|0.1|81|0|0.1|640|cucharadita:5
Grasas|Mayonesa|680|1|0.6|75|0|0.6|630|cucharada:14
Grasas|Maní tostado|585|24|21|50|8|4|6|puñado:20,cucharada:15
Grasas|Mantequilla de maní|588|25|20|50|6|9|450|cucharada:16
Grasas|Almendras|579|21|22|50|12.5|4.4|1|puñado:20
Snacks|Azúcar|387|0|100|0|0|100|1|cucharadita:5
Snacks|Miel|304|0.3|82|0|0.2|82|4|cucharada:21
Snacks|Mermelada|250|0.4|62|0.1|1|48|30|cucharada:20
Snacks|Chocolate|546|4.9|61|31|7|48|24|tableta:30
Snacks|Alfajor|444|4.4|66|17.7|1|40|150|unidad:45
Snacks|Galletas dulces|480|6|68|20|2|30|350|paquete:40
Snacks|Papas fritas de bolsa|536|7|53|34|4.4|0.3|525|bolsa:45
Bebidas|Gaseosa|42|0|10.6|0|0|10.6|4|botella:500,lata:355,vaso:250
Bebidas|Gaseosa sin azúcar|0.3|0|0|0|0|0|10|botella:500,lata:355
Bebidas|Cerveza|43|0.5|3.6|0|0|0|4|botella:620,lata:355
Bebidas|Chicha morada con azúcar|50|0.2|12.5|0|0.2|12|2|vaso:250
Bebidas|Jugo de naranja natural|45|0.7|10.4|0.2|0.2|8.4|1|vaso:250
Bebidas|Jugo de frutas con azúcar|60|0.5|14.5|0.1|0.5|13|3|vaso:300
Bebidas|Café negro|1|0.1|0|0|0|0|2|taza:240
Bebidas|Café con leche y azúcar|45|2|6|1.5|0|6|30|taza:240
Bebidas|Bebida rehidratante|26|0|6.4|0|0|6|45|botella:500
Platos|Pollo saltado light|112|11.3|8|4|1.2|2|300|plato:400
Platos|Lomo saltado|170|8|18|7|1.5|2|320|plato:500
Platos|Ají de gallina con arroz|167|7.8|16.7|7.3|1|2|300|plato:450
Platos|Ají de gallina light|133|8.9|13.3|4.4|1|2|280|plato:450
Platos|Arroz con pollo|144|7.8|17.8|4|1.5|1|300|plato:450
Platos|Seco de pollo con frejoles|130|9|15|3.4|3|1|300|plato:500
Platos|Tallarines verdes con bistec|178|8.9|18.9|7.1|1.5|2|320|plato:450
Platos|Ceviche de pescado|92|16|4|1.2|0.8|2|400|plato:250
Platos|Causa de pollo o atún|150|7|17.5|5.5|1.5|1|250|porción:200
Platos|Arroz chaufa casero|150|8.8|18.8|4.3|1|1|450|plato:400
Platos|Arroz chaufa de chifa|170|6|22|6|1|1|600|plato:500
Platos|Papa a la huancaína|160|3.6|14|10|1.5|2|350|plato:250
Platos|Lentejas con arroz|120|4.5|22.5|1.2|4|1|200|plato:400
Platos|Sudado de pescado con yuca|112|11.2|10|2.5|1|2|350|plato:400
Platos|Caldo de gallina|75|5.8|5.8|3|0.3|0.5|350|plato:600
Platos|Menestrón|70|3|10|1.8|3|2|250|plato:500
Platos|Anticuchos con papa|150|11.7|10|6.7|1|1|400|plato:300
Platos|Salchipapa|229|5.7|21.4|13.1|2.5|1|600|plato:350
Platos|Tamal|200|6|17.5|12|2|1|450|unidad:200
Platos|Pan con chicharrón|240|10|20|13.2|1.5|2|550|unidad:250
Platos|Pollo a la brasa con papas|200|10|12|12|1.5|1|450|cuarto de pollo:500
Platos|Hamburguesa|260|12.5|20|14|2|5|500|unidad:200
Platos|Pizza|266|11|33|10|2.3|3.6|600|tajada:107
Platos|Tortilla de verduras|147|9.3|4|10|1|2|250|porción:150
Platos|Ensalada de pollo con palta|133|13.3|4|7.3|3|2|250|plato:300
Platos|Pollo al horno con verduras|114|12.9|4.3|4.9|2|2|250|plato:350
Platos|Saltado de verduras con carne|120|11.4|5.1|5.7|2|3|400|plato:350
Platos|Avena con leche y plátano|100|4|17|2|2|9|60|plato:350
Platos|Batido de plátano con leche|80|3.25|13.75|1.5|1|10|50|vaso:400
Platos|Pan con palta|212|4.7|26|10.6|4|1|350|unidad:85
Platos|Pan con huevo|247|11.8|23.5|11.8|1|1|400|unidad:85
Platos|Pan con queso|277|12.3|30.8|10.8|1|1|700|unidad:65
Platos|Pan con pollo|233|15|20.8|10|1|2|450|unidad:120
Platos|Picarones|300|3.3|46.7|11.3|1.5|25|200|porción:150
Platos|Mazamorra morada|110|0.5|26|0.25|1|20|10|taza:200
Platos|Arroz con leche|140|3|25|3|0.3|18|50|taza:200
`;

// Plantillas del plan: [nombre, [[alimento, gramos], ...]]
window.PLAN_T = {
  des: [
    ["Huevos con pan integral y plátano", [["Huevo entero",150],["Clara de huevo",66],["Pan integral de molde",60],["Plátano",120]]],
    ["Avena con leche, plátano y huevos", [["Avena en hojuelas",50],["Leche descremada",240],["Plátano",120],["Huevo entero",100]]],
    ["Pan con pollo, yogur y papaya", [["Pan francés",70],["Pechuga de pollo",100],["Yogur griego natural",170],["Papaya",145]]],
    ["Tortilla con palta y naranja", [["Huevo entero",100],["Clara de huevo",99],["Palta",50],["Pan integral de molde",60],["Naranja",150]]]
  ],
  mm: [
    ["Yogur griego con maní", [["Yogur griego natural",170],["Maní tostado",20]]],
    ["Manzana con huevos sancochados", [["Manzana",180],["Huevo entero",100]]],
    ["Leche con mandarina y almendras", [["Leche descremada",240],["Mandarina",90],["Almendras",15]]]
  ],
  alm: [
    ["Pollo saltado light", [["Pechuga de pollo",180],["Cebolla",80],["Tomate",120],["Papa blanca sancochada",150],["Arroz blanco cocido",100],["Aceite vegetal",7]]],
    ["Lentejas con arroz y huevo", [["Lentejas cocidas",200],["Arroz blanco cocido",130],["Huevo entero",50],["Ensalada mixta",150],["Aceite vegetal",5]]],
    ["Seco de pollo con frejoles", [["Pollo pierna sin piel",180],["Frejol canario cocido",150],["Arroz blanco cocido",120],["Aceite vegetal",7]]],
    ["Ceviche con camote y choclo", [["Tilapia",220],["Cebolla",80],["Camote sancochado",120],["Choclo sancochado",75]]],
    ["Arroz chaufa casero", [["Pechuga de pollo",150],["Huevo entero",100],["Arroz blanco cocido",180],["Cebolla",30],["Aceite vegetal",8]]],
    ["Bistec a la plancha con quinua", [["Bistec de res magro",150],["Quinua cocida",185],["Ensalada mixta",150],["Palta",50]]],
    ["Bonito a la plancha con papas", [["Bonito",180],["Papa amarilla sancochada",180],["Ensalada mixta",150],["Aceite vegetal",5]]],
    ["Tallarín saltado de pollo", [["Pechuga de pollo",160],["Fideos cocidos",180],["Cebolla",60],["Tomate",80],["Pimiento",60],["Aceite vegetal",7]]]
  ],
  tar: [
    ["Pan con atún", [["Atún en agua",120],["Pan francés",35]]],
    ["Plátano con batido de proteína", [["Plátano",120],["Proteína en polvo (whey)",30],["Leche descremada",240]]],
    ["Huevos sancochados con mandarina", [["Huevo entero",100],["Mandarina",90]]],
    ["Pan integral con queso fresco", [["Pan integral de molde",60],["Queso fresco",30]]]
  ],
  cen: [
    ["Pollo con verduras y camote", [["Pechuga de pollo",170],["Brócoli",150],["Zanahoria",60],["Camote sancochado",100],["Aceite vegetal",5]]],
    ["Tortilla de verduras", [["Huevo entero",150],["Clara de huevo",66],["Espinaca",60],["Tomate",80],["Pan integral de molde",30],["Aceite vegetal",5]]],
    ["Jurel sudado con yuca", [["Jurel",170],["Tomate",80],["Cebolla",60],["Yuca sancochada",100]]],
    ["Ensalada de pollo con palta", [["Pechuga de pollo",150],["Lechuga",80],["Tomate",120],["Palta",50],["Choclo sancochado",60]]],
    ["Saltado de vainitas con carne", [["Bistec de res magro",140],["Vainitas",100],["Cebolla",60],["Pimiento",60],["Arroz blanco cocido",80],["Aceite vegetal",5]]]
  ]
};
