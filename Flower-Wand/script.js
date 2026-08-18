const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const flowerContainer = document.getElementById("flowerContainer");
const flowerCount = document.getElementById("flowerCount");

let flowers = 0;
let lastX = 0;
let lastY = 0;

let started = false;

const flowerTypes = [
    "🌸",
    "🌷",
    "🌺",
    "🌼",
    "💮",
    "🪻"
];

/* Canvas size */

function resizeCanvas() {

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);


/* Create flower */

function createFlower(x, y) {

    const flower = document.createElement("div");

    flower.classList.add("flower");

    flower.innerHTML =
        flowerTypes[
            Math.floor(Math.random() * flowerTypes.length)
        ];

    flower.style.left = `${x}px`;
    flower.style.top = `${y}px`;

    flower.style.fontSize =
        `${25 + Math.random() * 30}px`;

    flower.style.animationDuration =
        `${1.2 + Math.random() * 1.5}s`;

    flowerContainer.appendChild(flower);

    flowers++;

    flowerCount.textContent = flowers;

    setTimeout(() => {

        flower.remove();

    }, 3000);
}


/* Create sparkle trail */

function createSparkle(x, y) {

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        3 + Math.random() * 4,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "white";

    ctx.shadowBlur = 15;

    ctx.shadowColor = "white";

    ctx.fill();

    ctx.shadowBlur = 0;
}


/* Draw wand trail */

function drawTrail(x, y) {

    ctx.beginPath();

    ctx.moveTo(lastX, lastY);

    ctx.lineTo(x, y);

    ctx.strokeStyle = "rgba(255,255,255,0.7)";

    ctx.lineWidth = 3;

    ctx.lineCap = "round";

    ctx.stroke();

}


/* Hand detection */

function onResults(results) {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    if (
        !results.multiHandLandmarks ||
        results.multiHandLandmarks.length === 0
    ) {

        return;

    }

    const landmarks =
        results.multiHandLandmarks[0];

    /*
        Landmark 8 = index finger tip
    */

    const indexFinger =
        landmarks[8];

    /*
        Convert MediaPipe coordinates
        to screen coordinates.

        X is flipped because webcam
        preview is mirrored.
    */

    const x =
        (1 - indexFinger.x) *
        window.innerWidth;

    const y =
        indexFinger.y *
        window.innerHeight;


    /* Draw trail */

    if (lastX !== 0 && lastY !== 0) {

        drawTrail(x, y);

    }

    /* Sparkles */

    for (let i = 0; i < 3; i++) {

        createSparkle(
            x + (Math.random() - 0.5) * 20,
            y + (Math.random() - 0.5) * 20
        );

    }


    /*
        Create flowers when
        finger moves enough distance
    */

    const distance = Math.sqrt(
        Math.pow(x - lastX, 2) +
        Math.pow(y - lastY, 2)
    );

    if (distance > 35) {

        createFlower(x, y);

    }

    lastX = x;
    lastY = y;
}


/* MediaPipe Hands */

const hands = new Hands({
    locateFile: (file) => {

        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;

    }
});


hands.setOptions({

    maxNumHands: 1,

    modelComplexity: 1,

    minDetectionConfidence: 0.6,

    minTrackingConfidence: 0.6

});


hands.onResults(onResults);


/* Start camera */

startButton.addEventListener("click", async () => {

    if (started) {
        return;
    }

    started = true;

    startButton.textContent =
        "🪄 Flower Wand Active";

    startButton.disabled = true;

    try {

        const stream =
            await navigator.mediaDevices.getUserMedia({
                video: true
            });

        video.srcObject = stream;

        const camera = new Camera(video, {

            onFrame: async () => {

                await hands.send({
                    image: video
                });

            },

            width: 1280,
            height: 720

        });

        camera.start();

    } catch (error) {

        console.error(error);

        alert(
            "Camera permission is required to use the Flower Wand."
        );

        startButton.disabled = false;

        startButton.textContent =
            "🪄 Start Flower Wand";

        started = false;

    }

});