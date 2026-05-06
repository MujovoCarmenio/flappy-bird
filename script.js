$(document).ready(function() {
    // Referências do DOM
    const $bird = $('#bird');
    const $game = $('#game-container');
    const $scoreLabel = $('#score');

    // SFX
    const sfxWing = new Audio('assets/sfx_wing.wav');
    const sfxPoint = new Audio('assets/sfx_point.wav');
    const sfxHit = new Audio('assets/sfx_hit.wav');
    const sfxDie = new Audio('assets/sfx_die.wav');
    const sfxSwoosh = new Audio('assets/sfx_swooshing.wav');

    // Estado do Jogo
    let gravity = 0.25;
    let velocity = 0;
    let score = 0;
    let gameActive = false;
    let isDead = false;
    let pipeInterval;
    let animationId;

    function jump() {
        if (!gameActive) return;
        velocity = -5.5;
        sfxWing.currentTime = 0;
        sfxWing.play();
    }
    function startGame() {
        gameActive = true;
        score = 0;
        velocity = 0;
        $scoreLabel.text(score);
        $('#message').fadeOut();
        sfxSwoosh.play();
        
        pipeInterval = setInterval(createPipe, 1400);
        update();
    }

    function createPipe() {
        const gap = 120;
        const minHeight = 50;
        const groundHeight = 100;
        const maxHeight = $game.height() - gap - minHeight - groundHeight;
        const randomH = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;

        $('<div class="pipe top-pipe"></div>').css({ height: randomH, top: 0 }).appendTo($game);
        $('<div class="pipe bottom-pipe"></div>').css({ height: $game.height() - randomH - gap - groundHeight, bottom: groundHeight }).appendTo($game);
    }

    function update() {
        if (!gameActive) return;

        // Pássaro
        velocity += gravity;
        let birdTop = parseFloat($bird.css('top'));
        $bird.css('top', birdTop + velocity);

        // Rotação
        let rotation = Math.min(Math.max(velocity * 3, -20), 90);
        $bird.css('transform', `rotate(${rotation}deg)`);

        // Colisão Chão
        if (birdTop >= $game.height() - 100 - $bird.height()) {
            gameOver();
            return;
        }

        // Canos
        $('.pipe').each(function() {
            let $p = $(this);
            let right = parseFloat($p.css('right'));
            $p.css('right', right + 2.5);

            if (checkCollision($bird, $p)) {
                gameOver();
            }

            // Ponto
            if ($p.hasClass('top-pipe') && !$p.data('scored') && right > 270) {
                $p.data('scored', true);
                score++;
                $scoreLabel.text(score);
                sfxPoint.play();
            }

            if (right > 350) $p.remove();
        });

        animationId = requestAnimationFrame(update);
    }

    function checkCollision($el1, $el2) {
        let r1 = $el1[0].getBoundingClientRect();
        let r2 = $el2[0].getBoundingClientRect();
        return !(r1.right < r2.left || r1.left > r2.right || r1.bottom < r2.top || r1.top > r2.bottom);
    }

    function gameOver() {
        gameActive = false;
        isDead = true;
        cancelAnimationFrame(animationId);
        clearInterval(pipeInterval);
        sfxHit.play();
        setTimeout(() => sfxDie.play(), 300);

        $('#final-score').text(score);
        $('#game-over').css('display', 'flex');
    }

    // Input Unificado
    $(window).on('keydown mousedown touchstart', function(e) {
        if (e.type === 'keydown' && e.which !== 32) return;
        e.preventDefault(); // Impede scroll no mobile

        if (!gameActive) {
            startGame();
        }
        
        if (isDead) {
            location.reload();
            return;
        }

        jump();
    });
});