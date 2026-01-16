const upload = document.getElementById("upload");
const resize = document.getElementById("resize");
const amountPixels = document.getElementById("amountPixels");
const sizePixelsX = document.getElementById("sizeX");
const sizePixelsY = document.getElementById("sizeY");
const posPixelsX = document.getElementById("posX");
const posPixelsY = document.getElementById("posY");
const durationPixels = document.getElementById("durationPixels");
const dataLength = document.getElementById("dataLength");
const compression = document.getElementById("compression");
const code = document.getElementById("code");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let loadedImage = null;

const colors = [
	[255, 255, 255],[0, 0, 0],[255, 0, 0],[0, 255, 0],[0, 0, 255],
	[128, 128, 128],[192, 192, 192],[64, 64, 64],
	[255, 165, 0],[255, 255, 0],[255, 192, 203],[255, 105, 180],
	[0, 255, 255],[0, 128, 255],[75, 0, 130],[128, 0, 128],
	[165, 42, 42],[210, 180, 140],[0, 128, 0],[173, 255, 47],
	[255, 215, 0],[255, 69, 0],[135, 206, 235],[34, 139, 34],
	[250, 197, 175], [89, 45, 27], [227, 149, 89], [115, 43, 13],
	[65, 81, 88], [64, 7, 7], [197, 113, 227], [20, 69, 18],
	[222, 40, 116], [138, 62, 25], [219, 113, 63], [200, 78, 3],
	[255, 249, 151], [0, 77, 67], [0, 51, 43], [1, 21, 62],
	[222, 121, 110], [118, 56, 63], [128, 89, 83], [106, 90, 205],
	[174, 138, 133], [90, 90, 90], [160, 160, 160], [204, 224, 250],
	[122, 152, 250], [74, 132, 250], [21, 50, 79], [109, 117, 141],
	[179, 185, 209], [239, 154, 154], [49, 27, 146], [56, 14, 105],
	[197, 64, 237], [156, 22, 62], [201, 20, 53], [227, 48, 101],
	[237, 57, 57], [245, 110, 37], [156, 37, 0], [250, 250, 62],
	[138, 171, 29], [83, 92, 0], [92, 173, 10], [60, 117, 2],
	[27, 54, 0]
]

function getClosestColor(r, g, b) {
    let closest = [0, 99999999]
    for (let i = 0; i < colors.length; i++) {
        let color = colors[i];
        let distance = 0.3 * (r - color[0]) ** 2 + 0.59 * (g - color[1]) ** 2 + 0.11 * (b - color[2]) ** 2
        if (distance < closest[1]) {
            closest = [i, distance]
        }
    }
    return closest[0]
}

resize.addEventListener("click", () => {
    updateCanvas(sizePixelsX.value, sizePixelsY.value);
})

upload.addEventListener("change", () => {
    const file = upload.files[0];
    if (!file) return;

    const img = new Image();
    img.src = URL.createObjectURL(file);

    img.onload = () => {
        loadedImage = img;
        updateCanvas(img.width, img.height);
    };
});

document.getElementById("copyCode").addEventListener("click", () => {
    const codeDiv = document.getElementById("code");
    const text = codeDiv.innerText;

    navigator.clipboard.writeText(text).then(() => {
        alert("Copied to clipboard!");
    }).catch(err => {
        console.error("Copy failed:", err);
    });
});

function updateCanvas(newX, newY) {
    if (!loadedImage) return;

    canvas.width = newX;
    canvas.height = newY;

    ctx.clearRect(0, 0, newX, newY);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(loadedImage, 0, 0, newX, newY);

    const imageData = ctx.getImageData(0, 0, newX, newY);
    const data = imageData.data;

    const pixels = [];

    for (let i = 0; i < data.length; i += 4) {
        let closestColor = getClosestColor(data[i], data[i + 1], data[i + 2])
        pixels.push(closestColor);
    }

    amountPixels.textContent = `Amount of pixels: ${pixels.length}`;
    sizePixelsX.value = newX;
    sizePixelsY.value = newY;

    let time = pixels.length * 20;
    if (time < 3600) time = (time / 60).toFixed(1) + " minutes";
    else if (time < 3600 * 24) time = (time / 3600).toFixed(1) + " hours";
    else time = (time / 86400).toFixed(1) + " days";

    durationPixels.textContent = `Minimal duration for 1 person: ${time}`;

    let output = ""
    let current_color = pixels[0];
    let amount_color = 0;

    let threshold = compression.value;
    let x1 = 0;
    let y1 = 0;
    for (let i = 0; i < pixels.length; i++) {
        if (pixels[i] != current_color && (amount_color > threshold || x1 == 0)) {
            output += `${current_color}:${amount_color};`
            current_color = pixels[i]
            amount_color = 1
        } else {
            amount_color += 1
        }
        x1 += 1;
        if (x1 == newX) {
            x1 = 0;
            y1 += 1;
        }
    }
    output += `${current_color}:${amount_color};`

    let outputSplit = output.split(";")
    let x = 0;
    let y = 0;
    for (let i = 0; i < outputSplit.length; i++) {
        let args = outputSplit[i].split(":")
        let color = args[0]
        let amount = args[1]
        for (let j = 0; j < amount; j++) {
            let id = ctx.createImageData(1,1);
            let d = id.data;
            d[0] = colors[color][0];
            d[1] = colors[color][1];
            d[2] = colors[color][2];
            d[3] = 255;
            ctx.putImageData(id, x, y);
            x += 1;
            if (x == newX) {
                x = 0;
                y += 1;
            }
        }
    }

    output = `${newX}:${newY};${output}`
    output = `${posPixelsX.value}:${posPixelsY.value};${output}`

    code.textContent = output
    dataLength.textContent = `Data length: ${output.length} characters`
}
