const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// キャンバスのサイズを設定
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// 感情の状態
const emotions = ['happy', 'excited', 'sleepy', 'curious', 'surprised', 'loving'];
const colors = {
    happy: ['#FFD93D', '#FF6B9D', '#C44569'],
    excited: ['#FF6B6B', '#FFE66D', '#4ECDC4'],
    sleepy: ['#A8E6CF', '#88D8A3', '#6BC4A8'],
    curious: ['#FFB6C1', '#FFA07A', '#FFD700'],
    surprised: ['#FF69B4', '#FF1493', '#FF6347'],
    loving: ['#FFB6C1', '#FFC0CB', '#FF69B4']
};

// 図形のクラス
class Shape {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'circle', 'square', 'line'
        this.size = Math.random() * 60 + 30;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        this.emotion = emotions[Math.floor(Math.random() * emotions.length)];
        this.baseColor = colors[this.emotion][Math.floor(Math.random() * colors[this.emotion].length)];
        this.color = this.baseColor;
        this.alpha = 0.8;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.interactionTime = 0;
        this.isInteracting = false;
        this.expression = this.getExpression();
    }

    getExpression() {
        const expressions = {
            happy: { eyes: '◉◉', mouth: '◡' },
            excited: { eyes: '◉◉', mouth: '◉' },
            sleepy: { eyes: '◔◔', mouth: '~' },
            curious: { eyes: '◐◑', mouth: '○' },
            surprised: { eyes: '◉◉', mouth: '○' },
            loving: { eyes: '♥♥', mouth: '◡' }
        };
        return expressions[this.emotion] || expressions.happy;
    }

    update() {
        // 境界で跳ね返る
        if (this.x < this.size || this.x > canvas.width - this.size) {
            this.vx *= -1;
        }
        if (this.y < this.size || this.y > canvas.height - this.size) {
            this.vy *= -1;
        }

        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;

        // インタラクション効果の減衰
        if (this.isInteracting) {
            this.interactionTime += 0.1;
            if (this.interactionTime > 30) {
                this.isInteracting = false;
                this.interactionTime = 0;
            }
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // インタラクション中の色とサイズの変化
        let currentSize = this.size;
        let currentColor = this.color;
        let currentAlpha = this.alpha;

        if (this.isInteracting) {
            const pulse = Math.sin(this.interactionTime * 0.3) * 0.3 + 1;
            currentSize = this.size * pulse;
            currentAlpha = Math.min(1, this.alpha + 0.2);
            // 色を明るく
            currentColor = this.lightenColor(this.baseColor, 30);
        }

        ctx.globalAlpha = currentAlpha;

        // 図形を描画
        if (this.type === 'circle') {
            this.drawCircle(currentSize, currentColor);
        } else if (this.type === 'square') {
            this.drawSquare(currentSize, currentColor);
        } else if (this.type === 'line') {
            this.drawLine(currentSize, currentColor);
        }

        // 表情を描画
        this.drawExpression(currentSize);

        ctx.restore();
    }

    drawCircle(size, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // ハイライト
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(-size / 6, -size / 6, size / 6, 0, Math.PI * 2);
        ctx.fill();
    }

    drawSquare(size, color) {
        ctx.fillStyle = color;
        ctx.fillRect(-size / 2, -size / 2, size, size);
        
        // ハイライト
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(-size / 2 + size / 8, -size / 2 + size / 8, size / 4, size / 4);
    }

    drawLine(size, color) {
        ctx.strokeStyle = color;
        ctx.lineWidth = size / 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-size / 2, 0);
        ctx.lineTo(size / 2, 0);
        ctx.stroke();
    }

    drawExpression(size) {
        ctx.save();
        ctx.rotate(-this.rotation);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.font = `${size / 4}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // 目
        ctx.fillText(this.expression.eyes, 0, -size / 6);
        // 口
        ctx.fillText(this.expression.mouth, 0, size / 6);
        
        ctx.restore();
    }

    lightenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const r = Math.min(255, (num >> 16) + percent);
        const g = Math.min(255, ((num >> 8) & 0x00FF) + percent);
        const b = Math.min(255, (num & 0x0000FF) + percent);
        return `rgb(${r}, ${g}, ${b})`;
    }

    checkInteraction(x, y) {
        const dx = x - this.x;
        const dy = y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.size) {
            this.isInteracting = true;
            this.interactionTime = 0;
            // 感情をランダムに変更
            this.emotion = emotions[Math.floor(Math.random() * emotions.length)];
            this.baseColor = colors[this.emotion][Math.floor(Math.random() * colors[this.emotion].length)];
            this.color = this.baseColor;
            this.expression = this.getExpression();
            // 少し動きを変える
            this.vx += (Math.random() - 0.5) * 2;
            this.vy += (Math.random() - 0.5) * 2;
            return true;
        }
        return false;
    }
}

// 図形の配列
const shapes = [];

// 初期図形を生成
function createShapes() {
    const numShapes = 20;
    for (let i = 0; i < numShapes; i++) {
        const type = ['circle', 'square', 'line'][Math.floor(Math.random() * 3)];
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        shapes.push(new Shape(x, y, type));
    }
}

createShapes();

// マウス/タッチの位置
let mouseX = 0;
let mouseY = 0;
let isMouseDown = false;

// マウスイベント
canvas.addEventListener('mousedown', (e) => {
    isMouseDown = true;
    handleInteraction(e.clientX, e.clientY);
});

canvas.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (isMouseDown) {
        handleInteraction(e.clientX, e.clientY);
    }
});

canvas.addEventListener('mouseup', () => {
    isMouseDown = false;
});

canvas.addEventListener('mouseleave', () => {
    isMouseDown = false;
});

// タッチイベント
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleInteraction(touch.clientX, touch.clientY);
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleInteraction(touch.clientX, touch.clientY);
});

// インタラクション処理
function handleInteraction(x, y) {
    shapes.forEach(shape => {
        shape.checkInteraction(x, y);
    });
}

// アニメーションループ
function animate() {
    // 背景をクリア（少し透明にして軌跡を残す）
    ctx.fillStyle = 'rgba(102, 126, 234, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 図形を更新して描画
    shapes.forEach(shape => {
        shape.update();
        shape.draw();
    });

    requestAnimationFrame(animate);
}

animate();


