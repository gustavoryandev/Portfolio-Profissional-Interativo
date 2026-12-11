import { supportedLanguage } from '../i18n/languages.js';

// Editorial facts from the catalog review in docs/github-projects.md and the linked commits.
const text = (pt, en, es) => ({ pt, en, es });

export const dossierFields = ['problem', 'contribution', 'decision', 'status', 'result'];

export function localizedDossier(id, language) {
  const dossier = projectDossiers[id];
  if (!dossier || !Object.hasOwn(projectDossiers, id)) return null;
  const lang = supportedLanguage(language) ?? 'pt';
  return Object.fromEntries(dossierFields.filter(field => dossier[field]?.[lang])
    .map(field => [field, dossier[field][lang]]));
}

export const projectDossiers = {
  portfolio: {
    problem: text('Reunir projetos, trajetória e formas de contato em uma interface que também aceite perguntas sobre o portfólio.', 'Bring projects, experience and ways to get in touch into an interface that also accepts questions about the portfolio.', "Reunir proyectos, trayectoria y vías de contacto en una interfaz que también responda preguntas sobre el portafolio."),
    contribution: text('Implementei a vitrine que converte rolagem vertical em percurso horizontal nos projetos.', 'I implemented the project gallery that maps vertical scrolling to a horizontal track.', "Implementé la galería de proyectos que convierte el desplazamiento vertical en un recorrido horizontal."),
    decision: text('A página pública e a conversa completa têm rotas próprias. As duas interfaces da Astra compartilham o contexto do Laboratório.', 'The public page and full chat have separate routes. Both Astra interfaces share the Laboratory context.', "La página pública y la conversación completa tienen rutas propias. Ambas interfaces de Astra comparten el contexto del Laboratorio."),
    result: text('A galeria oferece busca, filtros e links diretos para projetos. O Laboratório permite editar e executar os exemplos.', 'The gallery offers search, filters and direct project links. The Laboratory lets visitors edit and run examples.', "La galería ofrece búsqueda, filtros y enlaces directos a los proyectos. El Laboratorio permite editar y ejecutar los ejemplos."),
    blueprint: [['screen', 'Portfólio', 'Portfolio', "Portafolio"], ['chat', 'Astra', 'Astra', "Astra"], ['terminal', 'Laboratório', 'Laboratory', "Laboratorio"]],
  },
  'github-profile': {
    problem: text('Apresentar minha trajetória e destacar projetos no ponto de entrada do meu perfil GitHub.', 'Introduce my background and highlight projects on the landing page of my GitHub profile.', "Presentar mi trayectoria y destacar proyectos en la página principal de mi perfil de GitHub."),
    decision: text('Usei um README em Markdown com trechos HTML e cartões de estatísticas e integrações.', 'I used a Markdown README with HTML snippets and cards for statistics and integrations.', "Usé un README en Markdown con fragmentos de HTML y tarjetas de estadísticas e integraciones."),
    result: text('O perfil público reúne apresentação, tecnologias, projetos e o painel de contribuições.', 'The public profile brings together an introduction, technologies, projects and the contribution panel.', "El perfil público reúne mi presentación, tecnologías, proyectos y el panel de contribuciones."),
    blueprint: [['file', 'README', 'README', "README"], ['list', 'Projetos', 'Projects', "Proyectos"], ['chart', 'Contribuições', 'Contributions', "Contribuciones"]],
  },
  pokedex: {
    problem: text('Facilitar a consulta e a comparação dos Pokémon de Kanto.', 'Make it easier to look up and compare Kanto Pokémon.', "Facilitar la consulta y la comparación de los Pokémon de Kanto."),
    decision: text('A interface React consulta a PokéAPI e guarda os Pokémon capturados no navegador.', 'The React interface reads from PokéAPI and stores caught Pokémon in the browser.', "La interfaz de React consulta PokéAPI y guarda en el navegador los Pokémon capturados."),
    result: text('O catálogo inclui os 151 Pokémon de Kanto, com busca, filtro por tipo e comparação de atributos.', 'The catalog includes all 151 Kanto Pokémon, with search, type filters and stat comparison.', "El catálogo incluye los 151 Pokémon de Kanto, con búsqueda, filtros por tipo y comparación de atributos."),
    blueprint: [['cloud', 'PokéAPI', 'PokéAPI', "PokéAPI"], ['list', 'Pokédex', 'Pokédex', "Pokédex"], ['storage', 'Capturados', 'Caught', "Capturados"]],
  },
  'geosolar-platform': {
    problem: text('A equipe da PUC Minas criou o GEOSOLAR para quem precisa decidir se vale a pena instalar painéis solares em um imóvel e encontrar profissionais para a instalação.', 'The PUC Minas team built GEOSOLAR for property owners deciding whether solar panels are worth installing and looking for installers.', "El equipo de la PUC Minas creó GEOSOLAR para quienes necesitan saber si conviene instalar paneles solares en un inmueble y encontrar profesionales para la instalación."),
    contribution: text('Implementei o controlador REST de simulações solares em Spring Boot.', 'I implemented the Spring Boot REST controller for solar simulations.', "Implementé el controlador REST de simulaciones solares en Spring Boot."),
    contributionSource: 'https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2026-2-ti2-8243100-mentalist/commit/1fe45a5fed03a6c20db2daa411d35c196310910f',
    decision: text('O frontend React consulta uma API Spring Boot com persistência em MongoDB. A estimativa de geração usa PVGIS, com NASA POWER como fonte alternativa, e o cálculo da economia considera a tarifa da concessionária.', 'The React frontend calls a Spring Boot API backed by MongoDB. Generation estimates use PVGIS with NASA POWER as a fallback, and savings calculations use the local utility tariff.', "El frontend de React consulta una API de Spring Boot con persistencia en MongoDB. La estimación de generación utiliza PVGIS, con NASA POWER como fuente alternativa. El cálculo del ahorro considera la tarifa de la distribuidora eléctrica."),
    status: text('Projeto acadêmico em grupo com aplicação publicada. O simulador aceita visitantes e o histórico de simulações exige uma conta.', 'Published academic team project. Visitors can run a simulation and account holders can save their results.', "Proyecto académico en equipo con una aplicación publicada. El simulador admite visitantes y el historial de simulaciones requiere una cuenta."),
    result: text('O formulário reúne localização, consumo e dados do imóvel. O relatório em PDF apresenta painéis, geração, custo, economia e retorno estimados. Um diretório permite filtrar profissionais por serviço, região e avaliação.', 'The form collects location, consumption and property details. The PDF report covers panel count, generation, cost, savings and estimated payback. A directory lets visitors filter installers by service, region and rating.', "El formulario reúne la ubicación, el consumo y los datos del inmueble. El informe en PDF presenta el número de paneles y las estimaciones de generación, costo, ahorro y plazo de recuperación de la inversión. Un directorio permite filtrar profesionales por servicio, zona y valoración."),
    blueprint: [['screen', 'Imóvel e consumo', 'Property and usage', "Inmueble y consumo"], ['cloud', 'Dados solares', 'Solar data', "Datos solares"], ['chart', 'Viabilidade', 'Feasibility', "Viabilidad"]],
  },
  geosolar: {
    problem: text('Construir a interface acadêmica de acesso e recuperação de senha do GEOSOLAR.', 'Build the academic GEOSOLAR sign-in and password recovery interface.', "Desarrollar la interfaz académica de acceso y recuperación de contraseña de GEOSOLAR."),
    decision: text('Controladores MVC servem as páginas Thymeleaf e o envio de e-mail fica em um serviço próprio.', 'MVC controllers serve Thymeleaf pages and email delivery is handled in its own service.', "Los controladores MVC sirven las páginas de Thymeleaf y un servicio independiente se encarga del envío de correos."),
    status: text('Módulo acadêmico em dupla com telas, rotas e serviço de e-mail.', 'Pair-built academic module with screens, routes and an email service.', "Módulo académico desarrollado en pareja, con pantallas, rutas y un servicio de correo electrónico."),
    blueprint: [['screen', 'Telas', 'Pages', "Pantallas"], ['code', 'MVC', 'MVC', "MVC"], ['mail', 'E-mail', 'Email', "Correo electrónico"]],
  },
  snakepy: {
    problem: text('Criar em equipe um jogo Snake com dificuldades e placares separados.', 'Build a team Snake game with distinct difficulty levels and rankings.', "Crear en equipo un juego de Snake con niveles de dificultad y clasificaciones independientes."),
    contribution: text('Trabalhei na estilização dos ícones do jogo em src/jogo.py.', 'I worked on styling the game icons in src/jogo.py.', "Trabajé en el diseño de los iconos del juego en src/jogo.py."),
    contributionSource: 'https://github.com/warlleyz/SnakePy/commit/a3dac33b84a9f591242f48f101395edde4671b91',
    decision: text('O jogo usa Pygame, persiste rankings em arquivos por dificuldade e usa Pytest para as regras.', 'The game uses Pygame, persists rankings in files by difficulty and uses Pytest for its rules.', "El juego usa Pygame, guarda la clasificación en archivos separados por dificultad y prueba sus reglas con Pytest."),
    result: text('O repositório inclui três dificuldades, pausa, vidas e testes das regras do jogo.', 'The repository includes three difficulties, pause, lives and tests for game rules.', "El repositorio incluye tres niveles de dificultad, pausa, vidas y pruebas de las reglas del juego."),
    blueprint: [['game', 'Controles', 'Controls', "Controles"], ['grid', 'Tabuleiro', 'Board', "Tablero"], ['chart', 'Ranking', 'Ranking', "Clasificación"]],
  },
  'secure-login': {
    problem: text('Estudar autenticação e autorização com áreas para usuário e administrador.', 'Study authentication and authorization with separate areas for users and administrators.', "Estudiar la autenticación y la autorización con áreas separadas para usuarios y administradores."),
    decision: text('O estudo combina Spring Security, telas Thymeleaf e validação reCAPTCHA.', 'The study combines Spring Security, Thymeleaf views and reCAPTCHA validation.', "El estudio combina Spring Security, vistas de Thymeleaf y validación con reCAPTCHA."),
    result: text('O repositório documenta as classes e contém o fluxo de recuperação de senha por e-mail.', 'The repository documents the classes and contains the email password recovery flow.', "El repositorio documenta las clases e incluye el flujo de recuperación de contraseña por correo electrónico."),
    blueprint: [['screen', 'Acesso', 'Sign-in', "Inicio de sesión"], ['lock', 'Segurança', 'Security', "Seguridad"], ['mail', 'Recuperação', 'Recovery', "Recuperación"]],
  },
  'terminal-portfolio': {
    problem: text('Explorar uma apresentação profissional navegável por comandos de terminal.', 'Explore a professional presentation that can be navigated with terminal commands.', "Explorar una presentación profesional que se pueda recorrer con comandos de terminal."),
    decision: text('A interface em React combina navegação por comandos e visualizações, incluindo um globo 3D.', 'The React interface combines command navigation and visualizations, including a 3D globe.', "La interfaz de React combina la navegación por comandos con visualizaciones, entre ellas un globo 3D."),
    result: text('Há comandos para consultar projetos, currículo e habilidades.', 'Commands are available for viewing projects, the résumé and skills.', "Hay comandos para consultar los proyectos, el currículum y las habilidades."),
    blueprint: [['terminal', 'Comandos', 'Commands', "Comandos"], ['list', 'Portfólio', 'Portfolio', "Portafolio"], ['cloud', 'Integrações', 'Integrations', "Integraciones"]],
  },
  'votacao-fazenda': {
    problem: text('Simular uma votação e exibir a apuração por participante em um exercício acadêmico.', 'Simulate voting and display the count by contestant in an academic exercise.', "Simular una votación y mostrar el recuento por participante en un ejercicio académico."),
    decision: text('A navegação usa React Router e os votos são registrados em localStorage.', 'Navigation uses React Router and votes are recorded in localStorage.', "La navegación usa React Router y los votos se guardan en localStorage."),
    result: text('A página de resultados ordena os participantes e exibe percentuais calculados com os votos locais.', 'The results page ranks contestants and shows percentages calculated from local votes.', "La página de resultados ordena a los participantes y muestra los porcentajes calculados con los votos locales."),
    blueprint: [['list', 'Participantes', 'Contestants', "Participantes"], ['storage', 'Votos locais', 'Local votes', "Votos locales"], ['chart', 'Apuração', 'Tally', "Recuento"]],
  },
  'carrinho-cli': {
    problem: text('Praticar orientação a objetos com um faturamento simples no terminal.', 'Practice object-oriented programming with a simple terminal billing flow.', "Practicar la programación orientada a objetos mediante un flujo de facturación sencillo en la terminal."),
    decision: text('O exercício usa encapsulamento e ArrayList para manipular os itens.', 'The exercise uses encapsulation and ArrayList to manage items.', "El ejercicio usa encapsulamiento y ArrayList para gestionar los artículos."),
    result: text('O terminal permite escolher produtos, mudar quantidades e calcular a fatura.', 'The terminal lets users choose products, change quantities and calculate the invoice.', "La terminal permite elegir productos, cambiar cantidades y calcular la factura."),
    blueprint: [['list', 'Catálogo', 'Catalog', "Catálogo"], ['cart', 'Carrinho', 'Cart', "Carrito"], ['file', 'Fatura', 'Invoice', "Factura"]],
    replacesCatalogImage: true,
  },
  academia: {
    problem: text('Modelar planos de treino associados a alunos em um exercício de Programação Modular.', 'Model training plans tied to students in a Modular Programming exercise.', "Modelar planes de entrenamiento asociados a alumnos en un ejercicio de programación modular."),
    decision: text('O modelo Java representa alunos, academia, exercícios e planos de treino.', 'The Java model represents students, the gym, exercises and training plans.', "El modelo en Java representa a los alumnos, el gimnasio, los ejercicios y los planes de entrenamiento."),
    result: text('O exercício permite manipular fichas e fazer consultas por séries e repetições.', 'The exercise supports managing workout plans and querying by sets and repetitions.', "El ejercicio permite gestionar rutinas y consultarlas por series y repeticiones."),
    blueprint: [['users', 'Alunos', 'Students', "Alumnos"], ['file', 'Planos', 'Plans', "Planes"], ['activity', 'Exercícios', 'Exercises', "Ejercicios"]],
    replacesCatalogImage: true,
  },
  'mini-commerce': {
    problem: text('Montar um catálogo navegável a partir de uma base local de produtos.', 'Build a browsable catalog from a local product dataset.', "Crear un catálogo navegable a partir de datos locales de productos."),
    decision: text('O código usa JSON local e manipulação do DOM em JavaScript.', 'The code uses local JSON and JavaScript DOM manipulation.', "El código usa datos JSON locales y manipula el DOM con JavaScript."),
    result: text('O catálogo oferece busca por nome, filtro por categoria e detalhes de produtos.', 'The catalog offers name search, category filtering and product details.', "El catálogo ofrece búsqueda por nombre, filtros por categoría y detalles de los productos."),
    blueprint: [['storage', 'Dados', 'Data', "Datos"], ['search', 'Filtro', 'Filter', "Filtro"], ['cart', 'Produtos', 'Products', "Productos"]],
  },
  meddesk: {
    problem: text('Prototipar em equipe interfaces para agenda, consultas, histórico e internações.', 'Prototype interfaces for scheduling, appointments, records and hospital stays as a team.', "Crear en equipo un prototipo para la agenda, las consultas, los historiales y las hospitalizaciones."),
    decision: text('O repositório reúne documentação UML, templates Thymeleaf e uma base Spring Boot.', 'The repository brings together UML documentation, Thymeleaf templates and a Spring Boot foundation.', "El repositorio reúne documentación UML, plantillas de Thymeleaf y una estructura inicial en Spring Boot."),
    status: text('Protótipo acadêmico de interface e estrutura inicial da aplicação.', 'Academic prototype covering the interface and initial application structure.', "Prototipo académico que abarca la interfaz y la estructura inicial de la aplicación."),
    blueprint: [['file', 'Modelo UML', 'UML model', "Modelo UML"], ['screen', 'Telas', 'Views', "Vistas"], ['code', 'Spring Boot', 'Spring Boot', "Spring Boot"]],
  },
  'car-rental': {
    problem: text('Modelar os dados de uma locadora, dos cadastros às solicitações, contratos e análises de crédito.', 'Model vehicle rental data, from account and vehicle records to requests, contracts and credit checks.', "Modelar los datos del alquiler de vehículos, desde las cuentas y los registros de vehículos hasta las solicitudes, los contratos y los análisis de crédito."),
    contribution: text('Implementei a migração Flyway do esquema inicial de locação. Ela cria tabelas de contas, perfis de clientes, vínculos de emprego, veículos, solicitações, contratos de locação e crédito e histórico de status, com restrições e índices.', 'I implemented the Flyway migration for the initial rental schema. It creates tables for accounts, client profiles, employment, vehicles, requests, rental and credit contracts, and status history, with constraints and indexes.', "Implementé la migración Flyway para el esquema inicial de alquiler. Crea tablas para cuentas, perfiles de clientes, empleo, vehículos, solicitudes, contratos de alquiler y crédito e historial de estados, con restricciones e índices."),
    contributionSource: 'https://github.com/gustavoryandev/LABORATORIO-2-DIAW/commit/db93029f205310d8a69366660ad767949a9c1aee',
    decision: text('A base usa entidades Java e migrações SQL versionadas para PostgreSQL.', 'The foundation uses Java entities and versioned SQL migrations for PostgreSQL.', "La base usa entidades Java y migraciones SQL versionadas para PostgreSQL."),
    status: text('Base em desenvolvimento, com modelagem UML, persistência e configuração inicial React/Vite.', 'Foundation in development, with UML models, persistence and an initial React/Vite setup.', "Base en desarrollo con modelos UML, persistencia y una configuración inicial de React/Vite."),
    blueprint: [['file', 'Modelo UML', 'UML model', "Modelo UML"], ['code', 'Entidades Java', 'Java entities', "Entidades Java"], ['storage', 'Migrações SQL', 'SQL migrations', "Migraciones SQL"]],
  },
  'clima-api': {
    problem: text('Estudar como consultar dados meteorológicos de um serviço externo a partir de uma API Java.', 'Study how a Java API can look up weather data from an external service.', "Estudiar cómo una API en Java puede consultar datos meteorológicos de un servicio externo."),
    decision: text('O serviço usa RestTemplate para consultar a Open-Meteo.', 'The service uses RestTemplate to query Open-Meteo.', "El servicio usa RestTemplate para consultar Open-Meteo."),
    status: text('Estudo em construção, com consulta de cidades e endpoints meteorológicos em esboço.', 'Work-in-progress study with city lookup and draft weather endpoints.', "Estudio en desarrollo con búsqueda de ciudades y borradores de endpoints meteorológicos."),
    blueprint: [['search', 'Cidade', 'City', "Ciudad"], ['code', 'RestTemplate', 'RestTemplate', "RestTemplate"], ['cloud', 'Open-Meteo', 'Open-Meteo', "Open-Meteo"]],
  },
  'oficina-java': {
    problem: text('Modelar ordens de serviço, mecânicos e boxes em um exercício de orientação a objetos.', 'Model service orders, mechanics and workshop bays in an object-oriented exercise.', "Modelar órdenes de servicio, mecánicos y puestos de trabajo de un taller en un ejercicio orientado a objetos."),
    decision: text('O exercício representa essas entidades em classes Java e usa um menu de terminal.', 'The exercise represents these entities in Java classes and uses a terminal menu.', "El ejercicio representa estas entidades con clases Java y usa un menú de terminal."),
    status: text('Exercício em desenvolvimento, com parte do menu e das operações ainda em construção.', 'Exercise in development with parts of the menu and operations still under construction.', "Ejercicio en desarrollo con partes del menú y de las operaciones todavía en construcción."),
    blueprint: [['file', 'Ordens', 'Orders', "Órdenes"], ['users', 'Mecânicos', 'Mechanics', "Mecánicos"], ['grid', 'Boxes', 'Bays', "Puestos"]],
    replacesCatalogImage: true,
  },
};
