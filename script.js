function initPhysics() {
    const { Engine, Render, Runner, MouseConstraint, Mouse, World, Bodies, Composite, Events } = Matter;

    const engine = Engine.create();
    const world = engine.world;

    // Antigravity (nol tortishish kuchi)
    world.gravity.y = 0;
    world.gravity.x = 0;

    const runner = Runner.create();
    Runner.run(runner, engine);

    const domBodies = [];
    const linkElements = document.querySelectorAll('.physics-item');

    linkElements.forEach((el, index) => {
        // Ob'yektning xususiy kengligi va balandligi
        const width = el.offsetWidth;
        const height = el.offsetHeight;

        const x = window.innerWidth / 2 + (Math.random() - 0.5) * 500;
        const y = window.innerHeight / 2 + (Math.random() - 0.5) * 500;

        // Pillak shakliga mos kapsula ko'rinishi uchun
        const body = Bodies.rectangle(x, y, width, height, {
            restitution: 1, // Katta qaytish (bounciness)
            friction: 0.05,
            frictionAir: 0.005, // Havoga nisbatan qarshilikni kamaytirdik (ko'proq sirpanadi)
            chamfer: { radius: height / 2 },
            render: { visible: false }
        });

        Matter.Body.setVelocity(body, {
            x: (Math.random() - 0.5) * 15,
            y: (Math.random() - 0.5) * 15
        });
        Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.15);

        body.domElement = el;
        domBodies.push(body);
    });

    Composite.add(world, domBodies);

    // Chegaralar (Walls)
    const wallOptions = {
        isStatic: true,
        render: { visible: false },
        restitution: 0.9
    };

    const wallThickness = 100;
    let walls = [];

    function updateWalls() {
        if (walls.length > 0) {
            Composite.remove(world, walls);
        }
        const w = window.innerWidth;
        const h = window.innerHeight;

        walls = [
            Bodies.rectangle(w / 2, -wallThickness / 2, w + wallThickness * 2, wallThickness, wallOptions),
            Bodies.rectangle(w / 2, h + wallThickness / 2, w + wallThickness * 2, wallThickness, wallOptions),
            Bodies.rectangle(w + wallThickness / 2, h / 2, wallThickness, h + wallThickness * 2, wallOptions),
            Bodies.rectangle(-wallThickness / 2, h / 2, wallThickness, h + wallThickness * 2, wallOptions)
        ];
        Composite.add(world, walls);
    }
    updateWalls();

    // Sichqoncha nazorati (Mouse interaction)
    const mouse = Mouse.create(document.body);
    const mouseConstraint = MouseConstraint.create(engine, {
        mouse: mouse,
        constraint: {
            stiffness: 0.2, // yumshoqroq ilib olish
            render: { visible: false }
        }
    });

    Composite.add(world, mouseConstraint);

    // DOM elementlarni fizika obyektlariga moslashtirish
    Events.on(engine, 'afterUpdate', function () {
        domBodies.forEach(body => {
            const el = body.domElement;
            el.style.transform = `translate(-50%, -50%) translate(${body.position.x}px, ${body.position.y}px) rotate(${body.angle}rad)`;
        });
    });

    // Tugmalarning doimiy jonli suzib yurishini ta'minlash
    Events.on(engine, 'beforeUpdate', function () {
        domBodies.forEach(body => {
            // Tezlik tushsa, yana energiya beramiz
            if (body.speed < 1.5 && !mouseConstraint.body) {
                Matter.Body.applyForce(body, body.position, {
                    x: (Math.random() - 0.5) * 0.008,
                    y: (Math.random() - 0.5) * 0.008
                });
            }
        });
    });

    window.addEventListener('resize', updateWalls);

    // CLICK vs DRAG mantiqiy tekshiruvi (Mobil va Desktop)
    let isDragging = false;
    let startX, startY;

    const startDrag = (x, y) => {
        startX = x;
        startY = y;
        isDragging = false;
    };

    document.addEventListener('mousedown', (e) => startDrag(e.clientX, e.clientY));
    document.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) startDrag(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    const moveDrag = (x, y) => {
        if (startX !== undefined && startY !== undefined) {
            const dx = x - startX;
            const dy = y - startY;
            // Agar piksellarda biroz bo'lsa ham surilsa u DRAG hisoblanadi
            if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
                isDragging = true;
            }
        }
    };

    document.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
    document.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) moveDrag(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    linkElements.forEach(link => {
        link.addEventListener('click', (e) => {
            if (isDragging) {
                e.preventDefault();
            }
        });
    });
}

function startApp() {
    if (window.physicsInitialized) return;
    window.physicsInitialized = true;
    initPhysics();
}

// Custom Fontlar (Outfit) yuklanishini kutamizki, tugmalar o'lchami to'g'ri olinishiga ishonch hosil qilaylik.
if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startApp);
}
// Ekstru kutish holati u-n fallback:
window.addEventListener('load', startApp);
