
const canvas = document.querySelector('canvas.webgl')

const textureLoader = new THREE.TextureLoader()
const heart = textureLoader.load('img/10.png')

const scene = new THREE.Scene()

const starGeometry = new THREE.BufferGeometry()
const starCount = 5000
const starPositions = new Float32Array(starCount * 3)

for (let i = 0; i < starCount * 3; i++) {
    starPositions[i] = (Math.random() - 0.5) * 200
}

starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))

const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.02,
    sizeAttenuation: true,
    transparent: true,
    blending: THREE.AdditiveBlending
})

const starField = new THREE.Points(starGeometry, starMaterial)
scene.add(starField)

const starTexture = textureLoader.load('img/star_glow.png')
const stars = []
for (let i = 0; i < 1000; i++) {
    const material = new THREE.SpriteMaterial({
        map: starTexture,
        transparent: true,
        blending: THREE.AdditiveBlending
    })
    const star = new THREE.Sprite(material)

    star.position.set(
        (Math.random() - 0.5) * 200,
        (Math.random() - 0.5) * 200,
        (Math.random() - 0.5) * 200
    )

    const scale = Math.random() * 1.5 + 0.5
    star.scale.set(scale, scale, 1)

    scene.add(star)
    stars.push(star)
}

const shootingStars = []
const shootingStarTexture = textureLoader.load('img/star_glow.png')

function createShootingStar() {
    const material = new THREE.SpriteMaterial({
        map: shootingStarTexture,
        color: 0xffffff,
        transparent: true,
        blending: THREE.AdditiveBlending
    })

    const star = new THREE.Sprite(material)
    star.scale.set(0.6, 0.6, 1)

    scene.add(star)

    return {
        star,
        trail: [],
        maxTrail: 25
    }
}

function resetShootingStar(obj) {
    obj.star.position.set(
        (Math.random() - 0.5) * 40,
        Math.random() * 20 + 10,
        (Math.random() - 0.5) * 40
    )

    obj.star.userData.vx = (Math.random() - 0.5) * 0.6
    obj.star.userData.vy = (Math.random() - 0.5) * 0.6
    obj.star.userData.vz = (Math.random() - 0.5) * 0.6
    obj.star.userData.life = 150 + Math.random() * 150

    obj.trail.forEach(p => scene.remove(p))
    obj.trail = []
}

for (let i = 0; i < 6; i++) {
    const obj = createShootingStar()
    resetShootingStar(obj)
    shootingStars.push(obj)
}




let geometry = null
let material = null
let points = null

const parameters = {}
parameters.count = 100000
parameters.size = 0.02
parameters.radius = 4.5
parameters.branches = 5
parameters.spin = 1.2
parameters.randomness = 0.2
parameters.randomnessPower = 4
parameters.insideColor = '#00ffff'
parameters.outsideColor = '#ff00ff'

const generateGalaxy = () => {

    if (points !== null) {
        geometry.dispose()
        material.dispose()
        scene.remove(points)

    }

    const colorInside = new THREE.Color(parameters.insideColor)
    const colorOutside = new THREE.Color(parameters.outsideColor)

    geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(parameters.count * 3)
    const colors = new Float32Array(parameters.count * 3)


    for (let i = 0; i < parameters.count; i++) {

        const branchAngle = (i % parameters.branches) / parameters.branches * 2 * Math.PI


        const radius = Math.random() * parameters.radius
        const spinAngle = radius * parameters.spin
        const i3 = i * 3
        const randomX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() > 0.5 ? 1 : -1)
        const randomY = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() > 0.5 ? 1 : -1)
        const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() > 0.5 ? 1 : -1)

        positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX
        positions[i3 + 1] = 0 + randomY
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ

        const mixedColor = colorInside.clone()
        mixedColor.lerp(colorOutside, radius / parameters.radius)
        colors[i3] = mixedColor.r
        colors[i3 + 1] = mixedColor.g
        colors[i3 + 2] = mixedColor.b

    }

    geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3
        ))
    geometry.setAttribute(
        'color',
        new THREE.BufferAttribute(colors, 3
        ))

    material = new THREE.PointsMaterial({
        size: parameters.size,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        transparent: true,
        alphaMap: heart


    })
    points = new THREE.Points(geometry, material)


    scene.add(points)

}

generateGalaxy()

let heartGeometry, heartMaterial, heartPoints
let heartParticles = []

const generateHeart3D = () => {
    const heartCount = 10000
    heartGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(heartCount * 3)
    const colors = new Float32Array(heartCount * 3)

    const colorInside = new THREE.Color('#ff3366')
    const colorOutside = new THREE.Color('#ff99cc')

    let i3 = 0
    let generated = 0

    while (generated < heartCount) {
        const x = (Math.random() * 3 - 1.5)
        const y = (Math.random() * 3 - 1.5)
        const z = (Math.random() * 3 - 1.5)

        const f = Math.pow(x * x + (9 / 4) * y * y + z * z - 1, 3)
            - x * x * z * z * z
            - (9 / 80) * y * y * z * z * z

        if (f <= 0) {
            positions[i3] = x
            positions[i3 + 1] = y
            positions[i3 + 2] = z

            const r = Math.sqrt(x * x + y * y + z * z) / 1.5
            const mixedColor = colorInside.clone().lerp(colorOutside, r)
            colors[i3] = mixedColor.r
            colors[i3 + 1] = mixedColor.g
            colors[i3 + 2] = mixedColor.b

            heartParticles.push({
                baseX: x,
                baseY: y,
                baseZ: z,
                yOffset: Math.random() * 2,
                speed: 0.005 + Math.random() * 0.01
            })

            i3 += 3
            generated++
        }
    }

    heartGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    heartGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    heartMaterial = new THREE.PointsMaterial({
        size: 0.05,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        transparent: true,
        alphaMap: heart
    })

    heartPoints = new THREE.Points(heartGeometry, heartMaterial)
    heartPoints.rotation.x = -Math.PI / 2
    heartPoints.position.set(0, 3, 0)

    scene.add(heartPoints)
}

generateHeart3D()


const flyParticles = []
const flyGeometry = new THREE.BufferGeometry()
const flyCount = 500
const flyPositions = new Float32Array(flyCount * 3)

for (let i = 0; i < flyCount; i++) {
    const angle = Math.random() * Math.PI * 2
    const radius = parameters.radius
    const y = 0

    flyParticles.push({
        angle,
        radius,
        y,
        speed: 0.02 + Math.random() * 0.01,
        rise: 0.01 + Math.random() * 0.015
    })

    flyPositions[i * 3] = Math.cos(angle) * radius
    flyPositions[i * 3 + 1] = y
    flyPositions[i * 3 + 2] = Math.sin(angle) * radius
}

flyGeometry.setAttribute('position', new THREE.BufferAttribute(flyPositions, 3))

const flyMaterial = new THREE.PointsMaterial({
    size: 0.08,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    transparent: true,

    depthWrite: false,
    alphaMap: heart,
    color: 0xff3366
})

const flyPoints = new THREE.Points(flyGeometry, flyMaterial)
scene.add(flyPoints)

const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () => {

    sizes.width = window.innerWidth
    sizes.height = window.innerHeight


    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.x = 3
camera.position.y = 3
camera.position.z = 3
scene.add(camera)

const controls = new THREE.OrbitControls(camera, canvas)

controls.enableDamping = true

const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

const clock = new THREE.Clock()

const tick = () => {
    const elapsedTime = clock.getElapsedTime()

    if (points) {
        points.rotation.y = elapsedTime * 0.2
    }

    stars.forEach((star, i) => {

        star.material.opacity = 0.7 + Math.sin(elapsedTime * 3 + i) * 0.3

        const baseScale = 0.3 + (i % 5) * 0.1
        const flicker = 0.05 * Math.sin(elapsedTime * 5 + i)
        star.scale.set(baseScale + flicker, baseScale + flicker, 1)
    })

    if (heartPoints) {
        const scale = 1 + Math.sin(elapsedTime * 2) * 0.1
        heartPoints.scale.set(scale, scale, scale)
    }

    if (flyPoints) {
        const positions = flyGeometry.attributes.position.array

        for (let i = 0; i < flyCount; i++) {
            const p = flyParticles[i]

            p.angle += p.speed
            p.radius *= 0.98
            if (p.y > 1.5) {
                p.radius *= 0.97
            }
            p.y += p.rise

            if (p.y > 2.1) {
                p.angle = Math.random() * Math.PI * 2
                p.radius = parameters.radius * 0.5
                p.y = Math.random() * 0.2
            }

            positions[i * 3] = Math.cos(p.angle) * p.radius
            positions[i * 3 + 1] = p.y
            positions[i * 3 + 2] = Math.sin(p.angle) * p.radius
        }

        flyGeometry.attributes.position.needsUpdate = true
    }

    shootingStars.forEach((obj) => {
        const star = obj.star
        star.position.x += star.userData.vx
        star.position.y += star.userData.vy
        star.position.z += star.userData.vz
        star.userData.life--

        if (obj.trail.length < obj.maxTrail) {
            const tMat = new THREE.SpriteMaterial({
                map: shootingStarTexture,
                color: 0xffffff,
                transparent: true,
                opacity: 0.6,
                blending: THREE.AdditiveBlending
            })
            const tail = new THREE.Sprite(tMat)
            tail.scale.set(0.3, 0.3, 1)
            tail.position.copy(star.position)
            scene.add(tail)
            obj.trail.push(tail)
        } else {
            const oldest = obj.trail.shift()
            oldest.position.copy(star.position)
            oldest.material.opacity = 0.6
            obj.trail.push(oldest)
        }

        obj.trail.forEach((p, i) => {
            p.material.opacity *= 0.95
        })

        if (star.userData.life <= 0) {
            resetShootingStar(obj)
        }
    })

    controls.update()

    renderer.render(scene, camera)

    window.requestAnimationFrame(tick)
}


tick()

document.addEventListener("DOMContentLoaded", function () {
    const timBtn = document.getElementById("toggle-tim");
    const timIcon = document.getElementById("tim-icon");
    const timInfo = document.getElementById("tim-info");

    fetch("/account/me")
        .then(res => {
            if (!res.ok) throw new Error("Not logged in");
            return res.json();
        })
        .then(data => {
            if (typeof data.istim !== "undefined" && typeof data.total !== "undefined") {
                if (data.istim) {
                    timIcon.classList.remove("text-white", "heart-pulse");
                    timIcon.classList.add("text-danger");
                } else {
                    timIcon.classList.remove("text-danger");
                    timIcon.classList.add("text-white", "heart-pulse");
                }

                if (data.total > 0) {
                    if (data.istim) {
                        timInfo.innerText = `bạn và ${data.total - 1} người khác đã thích`;
                    } else {
                        timInfo.innerText = `${data.total} người đã thích`;
                    }
                } else {
                    timInfo.innerText = "";
                }
            }
        })
        .catch(() => {
            console.log("Chưa đăng nhập hoặc lỗi API.");
            timIcon.classList.remove("text-danger");
            timIcon.classList.add("text-white");
            timInfo.innerText = "";
        });

    if (timBtn) {
        timBtn.addEventListener("click", async () => {
            const res = await fetch("/account/toggle-tim", {
                method: "POST"
            });

            if (res.ok) {
                const data = await res.json();

                if (data.istim) {
                    timIcon.classList.remove("text-white", "heart-pulse");
                    timIcon.classList.add("text-danger");
                } else {
                    timIcon.classList.remove("text-danger");
                    timIcon.classList.add("text-white", "heart-pulse");
                }

                if (data.total > 0) {
                    if (data.istim) {
                        timInfo.innerText = `bạn và ${data.total - 1} người khác đã thích`;
                    } else {
                        timInfo.innerText = `${data.total} người đã thích`;
                    }
                } else {
                    timInfo.innerText = "";
                }
            }
        });
    }
});

