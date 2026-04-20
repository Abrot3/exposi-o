document.addEventListener('DOMContentLoaded', () => {
    // Inicializar ícones
    lucide.createIcons();

    // Loader
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
        }, 800);
    }, 2000);

    // Scroll Animations Observer
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
    };

    const countUp = (element) => {
        const target = parseFloat(element.getAttribute('data-target'));
        const suffix = element.getAttribute('data-suffix') || '';
        const duration = 2000; // 2 seconds
        const start = performance.now();

        const formatValue = (val) => {
            if (target >= 1000) return Math.round(val).toLocaleString('pt-BR');
            return val.toFixed(target % 1 !== 0 ? 2 : 0);
        };

        const update = (currentTime) => {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);

            // Easing out
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const currentValue = easeOutQuart * target;

            element.innerHTML = `${formatValue(currentValue)}<span>${suffix}</span>`;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        };
        requestAnimationFrame(update);
    };

    const intersectionObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add animation class
                entry.target.classList.add('animate-in');

                // If it contains a counter, trigger it
                const counters = entry.target.querySelectorAll('.counter');
                counters.forEach(counter => {
                    if (!counter.dataset.animated) {
                        countUp(counter);
                        counter.dataset.animated = 'true';
                    }
                });

                // If it contains progress bars, trigger them
                const processFills = entry.target.querySelectorAll('.progress-fill');
                processFills.forEach(fill => {
                    if (!fill.dataset.animated) {
                        fill.style.width = fill.getAttribute('data-width');
                        fill.dataset.animated = 'true';
                    }
                });

                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all hidden elements
    document.querySelectorAll('.hidden-init').forEach(el => {
        intersectionObserver.observe(el);
    });

    // Smooth scroll para âncoras da navbar
    document.querySelectorAll('.nav-links a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                targetEl.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Mapa Interativo
    const mapData = [
        {
            title: "Parlamento de Budapeste",
            desc: "A sede da Assembleia Nacional da Hungria, um edifício majestoso de estilo neogótico que repousa maravilhosamente às margens do Rio Danúbio.",
            img: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/23/5a/cc/7f/caption.jpg?w=1200&h=-1&s=1"
        },
        {
            title: "Ponte das Correntes",
            desc: "A primeira ponte permanente a ligar as cidades de Buda e Peste, um símbolo de união e progresso na capital húngara.",
            img: "https://worldby2.com.br/wp-content/uploads/2023/12/ponte-budapeste.jpg"
        },
        {
            title: "Castelo de Buda",
            desc: "O complexo histórico dos reis húngaros em Budapeste, oferecendo uma vista panorâmica deslumbrante de toda a cidade.",
            img: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Buda--Castles01.jpg/330px-Buda--Castles01.jpg"
        },
        {
            title: "Bastião dos Pescadores",
            desc: "Um terraço de estilo neogótico e neorromânico que parece saído de um conto de fadas, oferecendo as melhores vistas do Parlamento.",
            img: "https://upload.wikimedia.org/wikipedia/commons/a/a8/Fishermans_bastion_Budapest_IMG_1429.JPG"
        },
        {
            title: "Avenida Andrássy",
            desc: "A avenida mais icônica de Budapeste, reconhecida como Patrimônio Mundial, ligando o centro da cidade ao Parque da Cidade.",
            img: "https://media.istockphoto.com/id/1486542863/pt/foto/aerial-view-of-budapest-city-skyline-andrassy-avenue-oktogon-square-pest-hungary.jpg?s=612x612&w=0&k=20&c=oU_7scdGua-Ektj8NsUFkHyaTYxQXEvBt3NBsRPyniM="
        },
        {
            title: "Termas Széchenyi",
            desc: "Um dos maiores e mais belos complexos de banhos termais da Europa, famoso por sua arquitetura neobarroca e águas medicinais.",
            img: "https://media-cdn.tripadvisor.com/media/attractions-splice-spp-674x446/15/71/6b/df.jpg"
        },
        {
            title: "Colina Gellért",
            desc: "Oferece uma vista panorâmica inigualável de Budapeste e do Rio Danúbio, abrigando a Citadella e a Estátua da Liberdade.",
            img: "https://upload.wikimedia.org/wikipedia/commons/9/99/Citadella_-_Budapest.jpg"
        },
        {
            title: "Parque da Cidade (Városliget)",
            desc: "O principal parque de Budapeste, lar do Castelo de Vajdahunyad, zoológicos e o famoso rinque de patinação no gelo.",
            img: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2e/ae/f3/d2/see-the-city-park-from.jpg?w=1200&h=-1&s=1"
        },
        {
            title: "Mercado Central",
            desc: "O maior e mais antigo mercado coberto de Budapeste, famoso por sua arquitetura monumental e produtos locais.",
            img: "https://www.entrepratosecopos.com.br/storage/receitas/imagem1_7002.jpg"
        },
        {
            title: "Parque Népliget",
            desc: "O maior parque público de Budapeste, oferecendo caminhos arborizados tranquilos e o Planetário da cidade.",
            img: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2a/4f/f7/93/caption.jpg?w=1200&h=-1&s=1"
        },
        {
            title: "Citadella",
            desc: "A fortaleza histórica no topo da Colina Gellért, oferecendo uma das vistas mais estratégicas e belas da Europa.",
            img: "https://mundovastomundo.com.br/wp-content/uploads/2019/01/Citadel_Budapest2-e1547156612220.jpg"
        }
    ];

    const panelImg = document.getElementById('panel-img');
    const panelTitle = document.getElementById('panel-title');
    const panelDesc = document.getElementById('panel-desc');

    const updatePanel = (index) => {
        const data = mapData[index];
        if (!data) return;

        // Update panel with transition
        panelImg.style.opacity = '0';
        panelImg.style.transform = 'scale(1.1)';

        setTimeout(() => {
            panelImg.src = data.img;
            panelTitle.textContent = data.title;
            panelDesc.textContent = data.desc;

            panelImg.onload = () => {
                panelImg.style.opacity = '1';
                panelImg.style.transform = 'scale(1)';
            };
        }, 300);
    };

    // Ouvir seleção do mapa 3D
    window.addEventListener('locationSelected', (e) => {
        updatePanel(e.detail.index);
    });

    // Menu Mobile Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    const body = document.body;

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            navLinks.classList.toggle('active');
            
            const icon = menuToggle.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.setAttribute('data-lucide', 'x');
                body.style.overflow = 'hidden';
            } else {
                icon.setAttribute('data-lucide', 'menu');
                body.style.overflow = '';
            }
            lucide.createIcons();
        });

        // Fechar menu ao clicar em links
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                body.style.overflow = '';
                const icon = menuToggle.querySelector('i');
                icon.setAttribute('data-lucide', 'menu');
                lucide.createIcons();
            });
        });

        // Fechar ao clicar fora
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('active') && !navLinks.contains(e.target) && e.target !== menuToggle) {
                navLinks.classList.remove('active');
                body.style.overflow = '';
                const icon = menuToggle.querySelector('i');
                icon.setAttribute('data-lucide', 'menu');
                lucide.createIcons();
            }
        });
    }
});
