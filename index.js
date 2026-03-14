let pokemonList=[]
let page=1
let limit=20
let team=[]

const searchInput=document.getElementById("search")
const suggestions=document.getElementById("suggestions")

fetch("https://pokeapi.co/api/v2/pokemon?limit=1000")
.then(res=>res.json())
.then(data=>{
pokemonList=data.results.map(p=>p.name)
loadPage()
})

searchInput.addEventListener("input",()=>{

let value=searchInput.value.toLowerCase()

suggestions.innerHTML=""

if(value===""){
suggestions.classList.add("hidden")
return
}

let filtered=pokemonList.filter(p=>p.includes(value)).slice(0,6)

filtered.forEach(name=>{

let li=document.createElement("li")

li.textContent=name

li.className="p-2 hover:bg-gray-100 cursor-pointer"

li.onclick=()=>{
searchInput.value=name
suggestions.classList.add("hidden")
searchPokemon()
}

suggestions.appendChild(li)

})

suggestions.classList.remove("hidden")

})

function searchPokemon(){

let name=searchInput.value.toLowerCase()

document.getElementById("loading").classList.remove("hidden")

fetch(`https://pokeapi.co/api/v2/pokemon/${name}`)

.then(res=>res.json())

.then(data=>{

document.getElementById("loading").classList.add("hidden")

let statsHTML=""

data.stats.forEach(stat=>{

let color="bg-green-500"

if(stat.base_stat<80) color="bg-yellow-400"
if(stat.base_stat<50) color="bg-red-400"

statsHTML+=`

<div>

<div class="flex justify-between text-sm">

<span>${stat.stat.name}</span>

<span>${stat.base_stat}</span>

</div>

<div class="w-full bg-gray-200 rounded-full h-3">

<div class="${color} h-3 rounded-full"
style="width:${stat.base_stat}%"></div>

</div>

</div>

`

})

document.getElementById("result").innerHTML=`

<div class="text-center">

<h2 class="text-2xl font-bold capitalize">${data.name}</h2>

<img class="mx-auto w-40"
src="${data.sprites.other['official-artwork'].front_default}">

<div class="mt-3 space-y-2 text-left">

${statsHTML}

</div>

<button onclick="addToTeam('${data.name}')"
class="bg-blue-500 text-white px-3 py-1 rounded mt-2">

Add to Team

</button>

</div>

`

drawChart(data)
loadEvolution(data.species.url)

})

}

function randomPokemon(){

let id=Math.floor(Math.random()*1025)+1

fetch(`https://pokeapi.co/api/v2/pokemon/${id}`)
.then(res=>res.json())
.then(data=>{
searchInput.value=data.name
searchPokemon()
})

}

function drawChart(data){

let stats=data.stats.map(s=>s.base_stat)
let labels=data.stats.map(s=>s.stat.name)

new Chart(document.getElementById("statChart"),{

type:"radar",

data:{
labels:labels,
datasets:[{
label:data.name,
data:stats
}]
}

})

}

function loadEvolution(url){

fetch(url)

.then(res=>res.json())

.then(data=>fetch(data.evolution_chain.url))

.then(res=>res.json())

.then(evo=>{

let chain=evo.chain
let html=""

while(chain){

let name=chain.species.name

html+=`

<div class="text-center">

<img
src="https://img.pokemondb.net/sprites/home/normal/${name}.png"
class="w-20">

<p class="capitalize">${name}</p>

</div>

`

chain=chain.evolves_to[0]

}

document.getElementById("evolution").innerHTML=html

})

}

function addToTeam(name){

if(team.length>=6){
alert("Team full!")
return
}

team.push(name)

renderTeam()

}

function renderTeam(){

let container=document.getElementById("team")

container.innerHTML=""

team.forEach(p=>{

let img=`https://img.pokemondb.net/sprites/home/normal/${p}.png`

container.innerHTML+=`

<div class="border p-2 text-center">

<img src="${img}" class="w-16 mx-auto">

<p class="capitalize text-sm">${p}</p>

</div>

`

})

}

function filterType(){

let type=document.getElementById("typeFilter").value

fetch(`https://pokeapi.co/api/v2/type/${type}`)

.then(res=>res.json())

.then(data=>{

let pokedex=document.getElementById("pokedex")

pokedex.innerHTML=""

data.pokemon.slice(0,20).forEach(p=>{

let name=p.pokemon.name

let img=`https://img.pokemondb.net/sprites/home/normal/${name}.png`

pokedex.innerHTML+=`

<div onclick="quickSearch('${name}')"
class="border rounded p-2 text-center cursor-pointer">

<img src="${img}" class="w-20 mx-auto">

<p class="capitalize">${name}</p>

</div>

`

})

})

}

function loadPage(){

let offset=(page-1)*limit

fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`)

.then(res=>res.json())

.then(data=>{

let pokedex=document.getElementById("pokedex")

pokedex.innerHTML=""

data.results.forEach(p=>{

let img=`https://img.pokemondb.net/sprites/home/normal/${p.name}.png`

pokedex.innerHTML+=`

<div onclick="quickSearch('${p.name}')"
class="border rounded p-2 text-center cursor-pointer hover:scale-110 transition">

<img src="${img}" class="w-20 mx-auto">

<p class="capitalize text-sm">${p.name}</p>

</div>

`

})

})

}

function quickSearch(name){

searchInput.value=name
searchPokemon()

}

function nextPage(){
page++
loadPage()
}

function prevPage(){
if(page>1){
page--
loadPage()
}
}

function toggleDark(){

let body=document.getElementById("body")

body.classList.toggle("bg-gray-900")
body.classList.toggle("text-white")

}