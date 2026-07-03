const labPanel = document.getElementById('lab-inner-panel')
const labCanvas = document.getElementById('lab-canvas')
const bgCanvas = document.getElementById('bg-canvas')
const ctx = labCanvas.getContext('2d')
const ctx2 = bgCanvas.getContext('2d')
const treeSVG = document.getElementById("tree-example")
const restartButton = document.getElementById("restart-button")
const dpr = window.devicePixelRatio || 1;

let creatures = []
let foods = []
let trees = []

labCanvas.width = labPanel.clientWidth * dpr;
labCanvas.height = labPanel.clientHeight * dpr;
ctx.scale(dpr, dpr);
bgCanvas.width = labPanel.clientWidth * dpr;
bgCanvas.height = labPanel.clientHeight * dpr;
ctx2.scale(dpr, dpr);

const ui = {
    creatureAmount: document.getElementById('config-creature-amount'),
    foodAmount: document.getElementById('config-food-amount'),
    foodSpawnrate: document.getElementById('config-food-spawnrate'),
    foodValue: document.getElementById('config-food-value'),
    
    metabolicBase: document.getElementById('config-metabolic-base'),
    metabolicSpeed: document.getElementById('config-metabolic-speed'),
    metabolicSize: document.getElementById('config-metabolic-size'),
    
    reproductionThreshold: document.getElementById('config-reproduction-threshold'),
    mutationStrength: document.getElementById('config-mutation-strength'),

    treeAmount: document.getElementById('config-tree-amount')
};

let config = {
    creatureAmount: 50,
    foodAmount: 25,
    foodSpawnrate: 10,
    foodValue: 10,
    
    metabolicBase: 20,
    metabolicSpeed: 10,
    metabolicSize: 5,
    
    reproductionThreshold: 2,
    mutationStrength: 1,

    treeAmount: 20
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clearLabCanvas() {
    ctx.clearRect(0, 0, labCanvas.width, labCanvas.height)
}

function clearBGCanvas() {
    ctx2.clearRect(0, 0, bgCanvas.width, bgCanvas.height)
}

function newFood() {
    let f = new Food()
    foods.push(f)
}

function animate() {
    let babies = []

    clearLabCanvas()

    if (Math.random() < (config.foodSpawnrate / 1000)) {
        newFood()
    }

    for (let i = creatures.length - 1; i >= 0; i--) {
        let creature = creatures[i]

        creature.hunger -= creature.getMetabolicCost()
        if (creature.hunger <= 0) {
            creatures.splice(i, 1)
            continue
        }
        
        creature.draw()
        creature.update()

        for (let j = foods.length - 1; j >= 0; j--) {
            let food = foods[j]
            const dx = food.x - creature.x;
            const dy = food.y - creature.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance <= creature.radius + food.radius && creature.hunger <= 100 - food.foodValue ) {
                foods.splice(j, 1)
                creature.hunger += food.foodValue
                creature.untilReproduce -= 1

                if (creature.untilReproduce <= 0) {
                    babies.push(creature.reproduce())
                }
            }
        }
    }

    for (let food of foods) {
        food.draw()
    }

    creatures = creatures.concat(babies)

    requestAnimationFrame(animate)
}

class Creature {
    constructor(
        radius = getRandomInt(5, 15),
        x = getRandomInt(radius, labCanvas.clientWidth - radius ),
        y = getRandomInt(radius, labCanvas.clientHeight - radius ),
        dx = (Math.random() - 0.5) * 10,
        dy = (Math.random() - 0.5) * 10,
        hunger = getRandomInt(75, 100),
        untilReproduce = config.reproductionThreshold,
    ) {
        this.x = x
        this.y = y
        this.dx = dx
        this.dy = dy
        this.radius = radius
        this.hunger = hunger
        this.untilReproduce = untilReproduce
    }

    draw() {
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
        ctx.fillStyle = "#743232"
        ctx.fill()
    }

    update() {
        if (this.x <= this.radius || this.x >= labCanvas.clientWidth - this.radius) {
            this.dx = -this.dx
        }

        if (this.y <= this.radius || this.y >= labCanvas.clientHeight - this.radius) {
            this.dy = -this.dy
        }

        this.x += this.dx
        this.y += this.dy
    }

    reproduce() {
        let mutatedRadius = Math.max(3, this.radius + ((Math.random() - 0.5) * 2) * config.mutationStrength)
        let mutatedDx = this.dx + ((Math.random() - 0.5) * 2) * config.mutationStrength
        let mutatedDy = this.dy + ((Math.random() - 0.5) * 2) * config.mutationStrength

        const baby = new Creature(mutatedRadius, this.x, this.y, mutatedDx, mutatedDy)

        this.untilReproduce = config.reproductionThreshold;

        return baby;
    }

    getMetabolicCost() {
        const speed = Math.sqrt(this.dx * this.dx + this.dy * this.dy)

        const baseCost = config.metabolicBase / 1000
        const speedCost = speed * config.metabolicSpeed / 1000
        const sizeCost = this.radius * config.metabolicSize / 1000
        
        return baseCost + speedCost + sizeCost
    }
}


class Food {
    constructor(
        radius = getRandomInt(4, 8),
        x = getRandomInt(radius, labCanvas.clientWidth - radius ),
        y = getRandomInt(radius, labCanvas.clientHeight - radius),
        foodValue = getRandomInt(1, config.foodSpawnrate),
    ) {
        this.x = x
        this.y = y
        this.radius = radius
        this.foodValue = foodValue
    }

    draw() {
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
        ctx.fillStyle = "#ce9120"
        ctx.fill()
    }
}

function generateNewTrees() {
    for (let i = 0; i < config.treeAmount; i++) {
        trees.push({
            x: getRandomInt(0, bgCanvas.clientWidth - 80),
            y: getRandomInt(0, bgCanvas.clientHeight - 80)
        })
    }

    for (let i = trees.length - 1; i >= 0; i--) {
        ctx2.drawImage(treeSVG, trees[i].x, trees[i].y, 80, 80);
    }
}

function startSimulation() {
    trees = []

    for (let i = 0; i < config.creatureAmount; i++) {
        let c = new Creature()
        creatures.push(c)
    }

    for (let i = 0; i < config.foodAmount; i++) {
        newFood()
    }

    if (treeSVG.complete) {
        setTimeout(generateNewTrees, 0)
    } else {
        treeSVG.onload = generateNewTrees
    }
}

let resizeTimeout;

window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);

    resizeTimeout = setTimeout(() => {
        labCanvas.width = labPanel.clientWidth * dpr;
        labCanvas.height = labPanel.clientHeight * dpr;
        ctx.scale(dpr, dpr);
        
        bgCanvas.width = labPanel.clientWidth * dpr;
        bgCanvas.height = labPanel.clientHeight * dpr;
        ctx2.scale(dpr, dpr);
        
        clearBGCanvas()
        trees = []
        generateNewTrees(); 
    }, 150);
});

const bindings = [
    { element: ui.creatureAmount, key: 'creatureAmount' },
    { element: ui.foodAmount, key: 'foodAmount' },
    { element: ui.foodSpawnrate,         key: 'foodSpawnrate' },
    { element: ui.foodValue,             key: 'foodValue' },
    { element: ui.metabolicBase,  key: 'metabolicBase' },
    { element: ui.metabolicSpeed, key: 'metabolicSpeed' },
    { element: ui.metabolicSize,  key: 'metabolicSize' },
    { element: ui.reproductionThreshold, key: 'reproductionThreshold' },
    { element: ui.mutationStrength, key: 'mutationStrength' },
    { element: ui.treeAmount, key: 'treeAmount'}
];

bindings.forEach(binding => {
    binding.element.value = config[binding.key]

    const sliderValue = binding.element.previousElementSibling.querySelector('.slider-value')
    if (sliderValue) {
        sliderValue.innerText = config[binding.key]
    }

    binding.element.addEventListener('input', (event) => {
        config[binding.key] = parseFloat(event.target.value);

        if (sliderValue) {
            sliderValue.innerText = config[binding.key]
        }
    });
});

restartButton.addEventListener("click", () => {
    clearLabCanvas()
    clearBGCanvas()
    creatures = []
    foods = []
    trees = []
    startSimulation()
})

startSimulation()
animate()