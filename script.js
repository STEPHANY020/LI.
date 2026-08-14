/* =====================================================
   BIBLIOTECA DIGITAL
   ===================================================== */

let books = JSON.parse(localStorage.getItem("myBooks")) || [];

let currentBookId = null;
let currentChapterIndex = null;
let currentReaderBook = null;
let fontSize = 18;


/* =====================================================
   INICIO
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadUser();

    renderHomeBooks();
    renderAllBooks();
    renderFavorites();
    populateEditorBooks();

    loadTheme();

    document.querySelectorAll(".nav-btn").forEach(button => {

        button.addEventListener("click", () => {

            const page = button.dataset.page;

            goToPage(page);

        });

    });

});


/* =====================================================
   NAVEGACIÓN
   ===================================================== */

function goToPage(page) {

    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");
    });

    const selectedPage = document.getElementById(`page-${page}`);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    const button = document.querySelector(`[data-page="${page}"]`);

    if (button) {
        button.classList.add("active");
    }

    const titles = {
        inicio: "Mis libros",
        crear: "Crear libro",
        editar: "Editar libro",
        ver: "Todos los libros",
        favoritos: "Favoritos",
        ingresar: "Ingresar libro"
    };

    document.getElementById("pageTitle").textContent =
        titles[page] || "Biblioteca";

    if (page === "editar") {
        populateEditorBooks();
    }

}


/* =====================================================
   USUARIO
   ===================================================== */

function loadUser() {

    const user = localStorage.getItem("libraryUser") || "Stephany";

    document.getElementById("sidebarUser").textContent = user;
    document.getElementById("topUser").textContent = user;

    document.querySelectorAll(".avatar, .mini-avatar, .logo-icon")
        .forEach((element, index) => {

            if (element.classList.contains("logo-icon")) return;

            element.textContent = user.charAt(0).toUpperCase();

        });

}


function openUserModal() {

    const user = localStorage.getItem("libraryUser") || "";

    document.getElementById("userNameInput").value = user;

    document.getElementById("userModal").classList.add("open");

}


function closeUserModal() {

    document.getElementById("userModal").classList.remove("open");

}


function saveUserName() {

    const name = document.getElementById("userNameInput").value.trim();

    if (!name) {
        alert("Escribe tu nombre.");
        return;
    }

    localStorage.setItem("libraryUser", name);

    loadUser();

    closeUserModal();

}


document.getElementById("userButton").addEventListener(
    "click",
    openUserModal
);


/* =====================================================
   CREAR LIBRO
   ===================================================== */

function createBook() {

    const title = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("bookAuthor").value.trim();
    const synopsis = document.getElementById("bookSynopsis").value.trim();
    const quote = document.getElementById("bookQuote").value.trim();
    const color = document.getElementById("bookColor").value;

    if (!title) {
        alert("Debes colocar el título del libro.");
        return;
    }

    const book = {

        id: Date.now().toString(),

        title,

        author:
            author ||
            localStorage.getItem("libraryUser") ||
            "Autora desconocida",

        synopsis,

        quote,

        color,

        favorite: false,

        published: false,

        imported: false,

        chapters: [

            {
                title: "Capítulo 1",
                quote: "",
                text: ""
            }

        ],

        createdAt: new Date().toISOString()

    };

    books.push(book);

    saveBooks();

    currentBookId = book.id;

    clearBookForm();

    populateEditorBooks();

    goToPage("editar");

    document.getElementById("editBookSelect").value = book.id;

    loadEditor();

}


function clearBookForm() {

    document.getElementById("bookTitle").value = "";
    document.getElementById("bookAuthor").value = "";
    document.getElementById("bookSynopsis").value = "";
    document.getElementById("bookQuote").value = "";
    document.getElementById("bookColor").value = "#6c5ce7";

}


/* =====================================================
   EDITOR
   ===================================================== */

function populateEditorBooks() {

    const select = document.getElementById("editBookSelect");

    if (!select) return;

    select.innerHTML =
        `<option value="">Selecciona un libro...</option>`;

    books.forEach(book => {

        const option = document.createElement("option");

        option.value = book.id;
        option.textContent = book.title;

        select.appendChild(option);

    });

}


function loadEditor() {

    const select = document.getElementById("editBookSelect");

    currentBookId = select.value;

    const list = document.getElementById("chapterList");

    list.innerHTML = "";

    if (!currentBookId) {

        document.getElementById("chapterEditor").innerHTML = `
            <div class="empty-editor">
                <span>📖</span>
                <h3>Selecciona un capítulo</h3>
                <p>Selecciona un libro para comenzar.</p>
            </div>
        `;

        return;
    }

    const book = getBook(currentBookId);

    if (!book) return;

    book.chapters.forEach((chapter, index) => {

        const button = document.createElement("button");

        button.className = "chapter-item";

        button.textContent =
            `${index + 1}. ${chapter.title || "Sin título"}`;

        button.onclick = () => openChapter(index);

        list.appendChild(button);

    });

    if (book.chapters.length > 0) {
        openChapter(0);
    }

}


function openChapter(index) {

    const book = getBook(currentBookId);

    if (!book) return;

    currentChapterIndex = index;

    const chapter = book.chapters[index];

    document.querySelectorAll(".chapter-item").forEach((button, i) => {

        button.classList.toggle(
            "active",
            i === index
        );

    });

    document.getElementById("chapterEditor").innerHTML = `

        <div class="chapter-form">

            <div class="form-group">

                <label>TÍTULO DEL CAPÍTULO</label>

                <input
                    id="chapterTitle"
                    value="${escapeAttribute(chapter.title || "")}"
                    placeholder="Título del capítulo"
                >

            </div>


            <div class="form-group">

                <label>FRASE DEL CAPÍTULO</label>

                <input
                    id="chapterQuote"
                    value="${escapeAttribute(chapter.quote || "")}"
                    placeholder="Una frase especial..."
                >

            </div>


            <div class="form-group">

                <label>CAPÍTULO: TEXTO</label>

                <textarea
                    id="chapterText"
                    placeholder="Escribe aquí tu capítulo..."
                >${escapeHtml(chapter.text || "")}</textarea>

            </div>


            <div class="form-group">

                <label>FRASE FINAL</label>

                <input
                    id="chapterEndQuote"
                    value="${escapeAttribute(chapter.endQuote || "")}"
                    placeholder="Frase para cerrar el capítulo..."
                >

            </div>


            <button
                class="primary-btn save-chapter"
                onclick="saveChapter()"
            >
                ✓ Guardar capítulo
            </button>

        </div>

    `;

}


function saveChapter() {

    const book = getBook(currentBookId);

    if (!book) return;

    const chapter = book.chapters[currentChapterIndex];

    chapter.title =
        document.getElementById("chapterTitle").value.trim();

    chapter.quote =
        document.getElementById("chapterQuote").value.trim();

    chapter.text =
        document.getElementById("chapterText").value;

    chapter.endQuote =
        document.getElementById("chapterEndQuote").value.trim();

    saveBooks();

    populateEditorBooks();

    document.getElementById("editBookSelect").value = book.id;

    loadEditor();

    alert("Capítulo guardado correctamente.");

}


function addChapter() {

    if (!currentBookId) {

        alert("Primero selecciona un libro.");

        return;
    }

    const book = getBook(currentBookId);

    book.chapters.push({

        title:
            `Capítulo ${book.chapters.length + 1}`,

        quote: "",

        text: "",

        endQuote: ""

    });

    saveBooks();

    loadEditor();

    openChapter(book.chapters.length - 1);

}


/* =====================================================
   PUBLICAR
   ===================================================== */

function publishBook(bookId) {

    const book = getBook(bookId);

    if (!book) return;

    book.published = !book.published;

    saveBooks();

    renderHomeBooks();
    renderAllBooks();
    renderFavorites();

    alert(
        book.published
            ? "📖 Libro publicado."
            : "El libro dejó de estar publicado."
    );

}


/* =====================================================
   LIBROS
   ===================================================== */

function getBook(id) {

    return books.find(book => book.id === id);

}


function saveBooks() {

    localStorage.setItem(
        "myBooks",
        JSON.stringify(books)
    );

}


function renderHomeBooks() {

    const container =
        document.getElementById("homeBooks");

    if (!container) return;

    container.innerHTML = "";

    const latest =
        [...books]
        .sort((a,b) =>
            new Date(b.createdAt) -
            new Date(a.createdAt)
        )
        .slice(0, 6);

    if (!latest.length) {

        container.innerHTML = `
            <div class="empty-library">

                <span>📚</span>

                <h3>Aún no tienes libros</h3>

                <p>Crea tu primera historia.</p>

            </div>
        `;

        return;
    }

    latest.forEach(book => {

        container.appendChild(
            createBookCard(book)
        );

    });

}


function renderAllBooks() {

    const container =
        document.getElementById("allBooks");

    if (!container) return;

    const search =
        (document.getElementById("searchBooks")?.value || "")
        .toLowerCase();

    container.innerHTML = "";

    const filtered =
        books.filter(book =>
            book.title.toLowerCase().includes(search) ||
            book.author.toLowerCase().includes(search)
        );

    if (!filtered.length) {

        container.innerHTML = `
            <div class="empty-library">

                <span>📖</span>

                <h3>No encontramos libros</h3>

                <p>Prueba con otro título.</p>

            </div>
        `;

        return;
    }

    filtered.forEach(book => {

        container.appendChild(
            createBookCard(book)
        );

    });

}


function renderFavorites() {

    const container =
        document.getElementById("favoriteBooks");

    if (!container) return;

    container.innerHTML = "";

    const favorites =
        books.filter(book => book.favorite);

    if (!favorites.length) {

        container.innerHTML = `
            <div class="empty-library">

                <span>☆</span>

                <h3>No tienes favoritos todavía</h3>

                <p>Presiona la estrella de un libro para guardarlo.</p>

            </div>
        `;

        return;
    }

    favorites.forEach(book => {

        container.appendChild(
            createBookCard(book)
        );

    });

}


function createBookCard(book) {

    const article =
        document.createElement("article");

    article.className = "book-card";

    article.innerHTML = `

        <div
            class="cover"
            style="background:
            linear-gradient(145deg,
            ${book.color},
            #2222)"
        >

            <button
                class="star ${book.favorite ? "favorite" : ""}"
                onclick="toggleFavorite('${book.id}')"
                title="Favorito"
            >
                ${book.favorite ? "★" : "☆"}
            </button>

            <div class="cover-symbol">✦</div>

            <h3>${escapeHtml(book.title)}</h3>

        </div>


        <div class="card-info">

            <h3>${escapeHtml(book.title)}</h3>

            <p>
                ${escapeHtml(book.author)}
            </p>

            <div class="card-actions">

                <button onclick="openReader('${book.id}')">
                    Leer
                </button>

                <button onclick="shareBook('${book.id}')">
                    Compartir
                </button>

            </div>

            <div class="card-actions">

                <button onclick="editSpecificBook('${book.id}')">
                    Editar
                </button>

                <button onclick="publishBook('${book.id}')">
                    ${book.published ? "Publicado ✓" : "Publicar"}
                </button>

            </div>

        </div>

    `;

    return article;

}


function editSpecificBook(id) {

    goToPage("editar");

    document.getElementById("editBookSelect").value = id;

    loadEditor();

}


function toggleFavorite(id) {

    const book = getBook(id);

    if (!book) return;

    book.favorite = !book.favorite;

    saveBooks();

    renderHomeBooks();
    renderAllBooks();
    renderFavorites();

}


/* =====================================================
   LECTOR
   ===================================================== */

function openReader(id) {

    const book = getBook(id);

    if (!book) return;

    currentReaderBook = book;

    document.getElementById("readerTitle").textContent =
        book.title;

    document.getElementById("readerAuthor").textContent =
        book.author;

    const content =
        document.getElementById("readerContent");

    let html = `

        <article
            class="reader-paper"
            style="font-size:${fontSize}px"
        >

            <h1>
                ${escapeHtml(book.title)}
            </h1>

            <div class="quote">
                ${escapeHtml(book.quote || "")}
            </div>

            <p>
                ${escapeHtml(book.synopsis || "")}
            </p>

    `;

    book.chapters.forEach((chapter, index) => {

        html += `

            <h2>
                ${index + 1}. ${escapeHtml(chapter.title)}
            </h2>

        `;

        if (chapter.quote) {

            html += `
                <div class="quote">
                    ${escapeHtml(chapter.quote)}
                </div>
            `;

        }

        html += `
            <p>
                ${escapeHtml(chapter.text || "")}
            </p>
        `;

        if (chapter.endQuote) {

            html += `
                <div class="quote">
                    ${escapeHtml(chapter.endQuote)}
                </div>
            `;

        }

    });

    html += `</article>`;

    content.innerHTML = html;

    document.getElementById("readerModal")
        .classList.add("open");

}


function closeReader() {

    document.getElementById("readerModal")
        .classList.remove("open");

}


function changeFontSize(amount) {

    fontSize += amount;

    if (fontSize < 14) fontSize = 14;
    if (fontSize > 28) fontSize = 28;

    if (currentReaderBook) {

        openReader(currentReaderBook.id);

    }

}


/* =====================================================
   COMPARTIR
   ===================================================== */

async function shareBook(id) {

    const book = getBook(id);

    if (!book) return;

    /*
       Se genera un enlace con la información del libro.
       Para libros muy grandes puede superar el límite
       de longitud de una URL.
    */

    const data =
        btoa(
            unescape(
                encodeURIComponent(
                    JSON.stringify(book)
                )
            )
        );

    const url =
        `${window.location.origin}${window.location.pathname}#book=${data}`;

    try {

        await navigator.clipboard.writeText(url);

        alert(
            "🔗 Enlace copiado. Puedes enviárselo a otra persona."
        );

    } catch {

        prompt(
            "Copia este enlace:",
            url
        );

    }

}


function shareCurrentBook() {

    if (!currentReaderBook) return;

    shareBook(currentReaderBook.id);

}


/* =====================================================
   ABRIR LIBRO DESDE LINK
   ===================================================== */

function checkSharedBook() {

    if (!window.location.hash.startsWith("#book=")) {
        return;
    }

    try {

        const encoded =
            window.location.hash.replace("#book=", "");

        const book =
            JSON.parse(
                decodeURIComponent(
                    escape(
                        atob(encoded)
                    )
                )
            );

        if (!book || !book.title) return;

        /*
           Si el libro viene desde un enlace,
           se agrega a la biblioteca local.
        */

        const exists =
            books.some(existing =>
                existing.id === book.id
            );

        if (!exists) {

            books.push(book);

            saveBooks();

            renderHomeBooks();
            renderAllBooks();
            renderFavorites();
            populateEditorBooks();

        }

        setTimeout(() => {

            openReader(book.id);

        }, 300);

    } catch (error) {

        console.error(
            "No se pudo abrir el libro compartido.",
            error
        );

    }

}


window.addEventListener(
    "load",
    checkSharedBook
);


/* =====================================================
   IMPORTAR PDF / WORD / TXT
   ===================================================== */

async function importBook(event) {

    const file =
        event.target.files[0];

    if (!file) return;

    const extension =
        file.name.split(".").pop().toLowerCase();

    try {

        if (extension === "txt") {

            const text =
                await file.text();

            createImportedBook(
                file.name.replace(".txt", ""),
                text
            );

        }

        else if (extension === "docx") {

            if (typeof mammoth === "undefined") {

                alert(
                    "No se pudo cargar el lector de Word."
                );

                return;
            }

            const arrayBuffer =
                await file.arrayBuffer();

            const result =
                await mammoth.extractRawText({
                    arrayBuffer
                });

            createImportedBook(
                file.name.replace(".docx", ""),
                result.value
            );

        }

        else if (extension === "pdf") {

            /*
                Para PDFs mantenemos el archivo como
                Data URL y lo guardamos localmente.
            */

            const reader =
                new FileReader();

            reader.onload = function(e) {

                const book = {

                    id: Date.now().toString(),

                    title:
                        file.name.replace(".pdf", ""),

                    author:
                        localStorage.getItem("libraryUser") ||
                        "Autora desconocida",

                    synopsis:
                        "Libro importado desde PDF.",

                    quote: "",

                    color: "#6c5ce7",

                    favorite: false,

                    published: true,

                    imported: true,

                    fileType: "pdf",

                    fileData: e.target.result,

                    chapters: [],

                    createdAt:
                        new Date().toISOString()

                };

                books.push(book);

                saveBooks();

                renderHomeBooks();
                renderAllBooks();
                populateEditorBooks();

                alert(
                    "📚 PDF ingresado correctamente."
                );

            };

            reader.readAsDataURL(file);

        }

        else {

            alert(
                "Formato no compatible."
            );

        }

    } catch (error) {

        console.error(error);

        alert(
            "No se pudo importar el archivo."
        );

    }

    event.target.value = "";

}


function createImportedBook(title, text) {

    const paragraphs =
        text
        .split(/\n\s*\n/)
        .filter(p => p.trim());

    const chapters = [

        {

            title: "Libro importado",

            quote: "",

            text,

            endQuote: ""

        }

    ];

    const book = {

        id: Date.now().toString(),

        title,

        author:
            localStorage.getItem("libraryUser") ||
            "Autora desconocida",

        synopsis:
            "Libro importado desde archivo.",

        quote: "",

        color: "#6c5ce7",

        favorite: false,

        published: true,

        imported: true,

        fileType: "text",

        chapters,

        createdAt:
            new Date().toISOString()

    };

    books.push(book);

    saveBooks();

    renderHomeBooks();
    renderAllBooks();
    populateEditorBooks();

    alert(
        "📚 Libro ingresado correctamente."
    );

}


/* =====================================================
   TEMA
   ===================================================== */

document.getElementById("themeButton")
    .addEventListener("click", () => {

        document.getElementById("themeModal")
            .classList.add("open");

    });


function closeThemeModal() {

    document.getElementById("themeModal")
        .classList.remove("open");

}


function setTheme(color) {

    document.documentElement
        .style.setProperty("--primary", color);

    document.documentElement
        .style.setProperty(
            "--primary-light",
            hexToRgba(color, .12)
        );

    localStorage.setItem(
        "libraryTheme",
        color
    );

    closeThemeModal();

}


function loadTheme() {

    const color =
        localStorage.getItem("libraryTheme");

    if (!color) return;

    setTheme(color);

}


function hexToRgba(hex, alpha) {

    const bigint =
        parseInt(hex.substring(1), 16);

    const r =
        (bigint >> 16) & 255;

    const g =
        (bigint >> 8) & 255;

    const b =
        bigint & 255;

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;

}


/* =====================================================
   SEGURIDAD HTML
   ===================================================== */

function escapeHtml(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


function escapeAttribute(value) {

    return escapeHtml(value);

}