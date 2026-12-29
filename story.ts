export const img=(id:number)=>'./f/'+id+'.webp'
export const cover=[42,10,54,38]
export const chat=['MH significa Meu Hamor?','Boa noite :)','KAKAKAKAKAKAKAK','Significa Matheus Henrique']
export const april=[
 {titulo:'A nossa primeira voltinha',fotos:[1,7,6].map(img),frases:['Aniversário da Cecília','Aniverssário da Alice','Feliz páscoa','Treino a dois','Piscina','Filme do Mario']},
 {titulo:'Mais uns joguinhos',fotos:[13,17].map(img),frases:['Overcooked!','Zeramos!','Gamers','The Sims 3','Luna','DLC']},
 {titulo:'Nosso primeiro show',fotos:[2,15,10].map(img),frases:['Casamento','Alok','Michael Jackson','Coco Bambu','Nós dois','26 de abril']},
 {titulo:'A saudade',fotos:[9,4,3].map(img),frases:['Chegou bem?','Boa noite','Saudade','Me liga?','Tinhamu','Até amanhã']}
]
export const may=[
 [69,'16 de maio','O nome do filme era Obsessão.','E eu já sabia o que queria te perguntar seis dias depois.'],
 [73,'22 de maio · Carreta Furacão','Primeiro, uma fotinha com o Goku.','Depois, uma cartinha dobrada ao meio.']
] as const
export const july=[
 [55,'O peixe que nada','Primeiro você…'],
 [56,'O molinete que trava','…depois eu.'],
 [51,'Nada de peixe aqui','Pra fechar o dia, almoço no Seu Texas.']
] as const
export const messages=['Te amo','Tinhamu','Eu te amo','Te amo mucho','Tiamo','Teamo','Te amo muito']
export const wall=[0,1,2].map(c=>Array.from({length:17},(_,i)=>({nome:(i+c)%2?'João':'Mayara',texto:messages[(i+c*3)%messages.length],direita:!!((i+c)%2)})))
export const eye={detail:'./iris.png',focus:{x:771,y:459,r:319},softness:2.4,portrait:'./rosto.png',photo:'./24.webp',eye:{x:397,y:368,r:58},travel:3.6,glare:.78,description:'O olhar na tela de cinema revela nossa selfie.'}
export const wave=[27,20,21,22,23,24,25,26,21,24,26,28]
export const slides=[
 {src:img(125),alt:'Stardew Valley',title:['Em abril The Sims 3.', 'Em outubro, você viciou em Stardew Valley.', 'E fundamos a Fazenda Bom Pastor.']},
 {src:img(119),alt:'Aula de direção',title:['A melhor motorista','de Codó.']},
 {src:img(123),alt:'No BK',title:['Uma paradinha','no BK.']},
 {src:img(120),alt:'Flor para Mayara',title:['Eu já sabia a cor','do seu vestido.']}
]
export const tunnel=[42,43,82,84,2,6,10,69,63,60,67,52,54,57,19,20,23,24,25,26,28,129,118,123,107,108,110,113,34,36,37,38]
const posters=[49,41,48,102,91,16,5,12,77,78,68,59,29,30,18,133,127,115,105,106,114,40]
const titles=['O Primata','A Empregada','O Morro dos Ventos Uivantes','Pânico 7','Casamento Sangrento 2','Super Mario Galaxy','Devoradores de Estrelas','Michael','O Diabo Veste Prada 2','Obsessão','Todo Mundo em Pânico','Toy Story 5','Homem-Aranha: Um Novo Dia','Insaciável','Coyote vs. Acme','Resident Evil','Verity','O Bosque Selvagem','Cara de Barro','Eu Sou o Rocky','Jogos Vorazes: Amanhecer na Colheita','Vingadores: Doutor Destino']
const notes=['Nosso primeiro filme. E a mordida no meu dedo.','Sexta-feira 13. Nosso primeiro beijo.','Foi aqui que vi você chorar pela primeira vez.','A foto desse dia foi parar na geladeira.','Refizemos tudo o que aconteceu no primeiro encontro.','Nossa primeira voltinha.','O melhor filme do ano, literalmente eu.','Fomos vestidos a caráter. p Au.','Te amassei no Hóckei de mesa e depois amassamos uma Pizza G.','O terror que a gente viu grudadinho de aflição.','Você dormiu.','Entre os jogos do Brasil na copa do mundo.','Nosso primeiro filme da Marvel.','O pior filme do ano.','Inesperadamente bom, e depois mais pizza G.','Meia boca, personagens bem burrinhos.','O shopping ficou completamente abandonado depois do filme.','Para comemorar meu aniverssário.','Decidido depois de um rodízio de Sushi.','Dia de sessão dupla.','O segundo filme do dia.','A última sessão do ano.']
export const films=posters.map((id,i)=>({title:titles[i],description:String(i+1).padStart(2,'0')+' / 22 · '+notes[i],image:img(id),vertical:.42,id}))
export const ending=[
 'Mayara, para mim MH significa Meu Hamor desde o primeiro dia em que te conheci.',
 'A gente viu 22 filmes, zerou vários jogos e foi de Teresina a Codó várias vezes. E aquele calzone? Até hoje, nada.',
 'Em maio eu dobrei um coração de papel pra te fazer um pedido importante.',
 'Hoje eu só queria te mostrar o quanto você é importante para mim e que vou continuar te escolhendo todos os dias.'
]
