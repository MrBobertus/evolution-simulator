const labPanel = document.getElementById('lab-panel')
const labCanvas = document.getElementById('lab-canvas')
const ctx = labCanvas.getContext('2d')

let creatures = []
let foods = []

labCanvas.width = labPanel.clientWidth
labCanvas.height = labPanel.clientHeight

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clearCanvas() {
    ctx.clearRect(0, 0, labCanvas.width, labCanvas.height)
}

function newFood() {
    let f = new Food()
    foods.push(f)
}

function animate() {
    let babies = []

    clearCanvas()

    if (Math.random() < 0.01) {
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
        untilReproduce = 2,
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
        ctx.fillStyle = "red"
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
        let mutatedRadius = Math.max(3, this.radius + (Math.random() - 0.5) * 2)
        let mutatedDx = this.dx + (Math.random() - 0.5) * 2
        let mutatedDy = this.dy + (Math.random() - 0.5) * 2

        const baby = new Creature(mutatedRadius, this.x, this.y, mutatedDx, mutatedDy)

        this.untilReproduce = 2;

        return baby;
    }

    getMetabolicCost() {
        const speed = Math.sqrt(this.dx * this.dx + this.dy * this.dy)

        const baseCost = 0.002
        const speedCost = speed * 0.001
        const sizeCost = this.radius * 0.0005
        
        return baseCost + speedCost + sizeCost
    }
}


class Food {
    constructor(
        radius = getRandomInt(4, 8),
        x = getRandomInt(radius, labCanvas.clientWidth - radius ),
        y = getRandomInt(radius, labCanvas.clientHeight - radius),
        foodValue = getRandomInt(1,8),
    ) {
        this.x = x
        this.y = y
        this.radius = radius
        this.foodValue = foodValue
    }

    draw() {
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
        ctx.fillStyle = "green"
        ctx.fill()
    }
}

for (let i = 0; i < 50; i++) {
    let c = new Creature()
    creatures.push(c)
}

for (let i = 0; i < 25; i++) {
    newFood()
}

animate()

window.addEventListener('resize', () => {
    labCanvas.width = labPanel.clientWidth
    labCanvas.height = labPanel.clientHeight
})