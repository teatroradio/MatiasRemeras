document.addEventListener("DOMContentLoaded", () => {
    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

    function guardarCarrito() {
        localStorage.setItem("carrito", JSON.stringify(carrito));
        actualizarContador();
    }

    function actualizarContador() {
        const contador = document.getElementById("contador-carrito");
        if (contador) {
            const total = carrito.reduce((acc, el) => acc + el.cantidad, 0);
            contador.textContent = total;
        }
    }

    function mostrarAviso(texto) {
        let aviso = document.getElementById("notificacion-dom");
        if (!aviso) {
            aviso = document.createElement("div");
            aviso.id = "notificacion-dom";
            Object.assign(aviso.style, {
                position: "fixed",
                bottom: "20px",
                right: "20px",
                background: "#222",
                color: "#fff",
                padding: "12px 20px",
                borderRadius: "8px",
                zIndex: "1000"
            });
            document.body.appendChild(aviso);
        }
        aviso.textContent = texto;
        aviso.style.display = "block";
        setTimeout(() => { aviso.style.display = "none"; }, 2500);
    }

    function agregarAlCarrito(prod) {
        const existe = carrito.find(item => item.id === prod.id);
        if (existe) {
            existe.cantidad++;
        } else {
            carrito.push({ ...prod, cantidad: 1 });
        }
        guardarCarrito();
        mostrarAviso(`"${prod.titulo}" agregada al carrito`);
    }

    actualizarContador();

    const contenedor = document.getElementById("contenedor-productos");
    if (contenedor) {
        fetch("./productos.json")
            .then(res => res.json())
            .then(productos => {
                contenedor.innerHTML = "";
                productos.forEach(p => {
                    const card = document.createElement("article");
                    card.className = "card";
                    card.innerHTML = `
                        <img src="${p.imagen}" alt="${p.alt}" width="300">
                        <h3>${p.titulo}</h3>
                        <p>${p.descripcion}</p>
                        <p class="precio">$${p.precio}</p>
                        <button class="btn btn-carrito">Agregar al carrito</button>
                    `;
                    card.querySelector(".btn-carrito").addEventListener("click", () => {
                        agregarAlCarrito({
                            id: `base-${p.id}`,
                            titulo: p.titulo,
                            precio: p.precio,
                            imagen: p.imagen
                        });
                    });
                    contenedor.appendChild(card);
                });
            })
            .catch(err => console.error(err));
    }

    const colorSel = document.getElementById("color-select");
    const txtInput = document.getElementById("texto-remera");
    const talleSel = document.getElementById("talle-select");
    const remera = document.getElementById("remera-virtual");
    const estampa = document.getElementById("estampa-texto");
    const btnPers = document.getElementById("btn-agregar-personalizada");

    if (colorSel && remera) {
        colorSel.addEventListener("change", (e) => {
            remera.className = `remera-${e.target.value}`;
        });
    }

    if (txtInput && estampa) {
        txtInput.addEventListener("input", (e) => {
            const val = e.target.value.trim();
            estampa.textContent = val === "" ? "Tu Manifiesto Aquí" : val;
        });
    }

    if (btnPers) {
        btnPers.addEventListener("click", () => {
            const color = colorSel ? colorSel.value : "blanca";
            const talle = talleSel ? talleSel.value : "M";
            const frase = txtInput && txtInput.value.trim()
                ? txtInput.value.trim()
                : "Sin frase";

            const precios = { blanca: 8000, gris: 9500, negra: 11000 };
            const fotos = {
                blanca: "img/remera.jpg.jpeg",
                gris: "img/remeragris.jpg.jpeg",
                negra: "img/remeranegra.jpg.png"
            };

            agregarAlCarrito({
                id: `pers-${color}-${talle}-${frase.toLowerCase()}`,
                titulo: `Remera ${color} (Talle ${talle}) - "${frase}"`,
                precio: precios[color] || 9000,
                imagen: fotos[color] || "img/remera.jpg.jpeg"
            });

            if (txtInput) txtInput.value = "";
            if (estampa) estampa.textContent = "Tu Manifiesto Aquí";
        });
    }

    const listaCarrito = document.getElementById("lista-carrito");
    const totalEl = document.getElementById("total-carrito");
    const btnVaciar = document.getElementById("btn-vaciar-carrito");
    const btnComprar = document.getElementById("btn-finalizar-compra");

    function renderizarCarrito() {
        if (!listaCarrito) return;
        listaCarrito.innerHTML = "";

        if (carrito.length === 0) {
            listaCarrito.innerHTML = "<p>Tu carrito está vacío.</p>";
            if (totalEl) totalEl.textContent = "$0";
            return;
        }

        let total = 0;
        carrito.forEach((item, i) => {
            const sub = item.precio * item.cantidad;
            total += sub;
            const img = item.imagen.startsWith("../")
                ? item.imagen
                : `../${item.imagen}`;

            const fila = document.createElement("article");
            fila.className = "item-carrito";
            fila.innerHTML = `
                <img src="${img}" alt="${item.titulo}" width="80">
                <div class="item-info">
                    <h3>${item.titulo}</h3>
                    <p>Precio: $${item.precio} | Subtotal: $${sub}</p>
                </div>
                <div class="item-controles">
                    <button type="button" class="btn-restar">-</button>
                    <span>${item.cantidad}</span>
                    <button type="button" class="btn-sumar">+</button>
                    <button type="button" class="btn-eliminar">Eliminar</button>
                </div>
            `;

            fila.querySelector(".btn-restar").addEventListener("click", () => {
                if (item.cantidad > 1) item.cantidad--;
                else carrito.splice(i, 1);
                guardarCarrito();
                renderizarCarrito();
            });

            fila.querySelector(".btn-sumar").addEventListener("click", () => {
                item.cantidad++;
                guardarCarrito();
                renderizarCarrito();
            });

            fila.querySelector(".btn-eliminar").addEventListener("click", () => {
                carrito.splice(i, 1);
                guardarCarrito();
                renderizarCarrito();
            });

            listaCarrito.appendChild(fila);
        });

        if (totalEl) totalEl.textContent = `$${total}`;
    }

    if (listaCarrito) renderizarCarrito();

    if (btnVaciar) {
        btnVaciar.addEventListener("click", () => {
            carrito = [];
            guardarCarrito();
            renderizarCarrito();
            mostrarAviso("Carrito vaciado.");
        });
    }

    if (btnComprar) {
        btnComprar.addEventListener("click", () => {
            if (carrito.length === 0) return mostrarAviso("El carrito está vacío.");
            carrito = [];
            guardarCarrito();
            renderizarCarrito();
            mostrarAviso("¡Gracias por tu compra! Tu pedido está en camino.");
        });
    }

    const formContacto = document.getElementById("form-contacto");
    if (formContacto) {
        formContacto.addEventListener("submit", (e) => {
            const nombre = document.getElementById("nombre").value.trim();
            const email = document.getElementById("email").value.trim();
            const mensaje = document.getElementById("mensaje").value.trim();
            const feedback = document.getElementById("mensaje-formulario");
            const valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

            if (!nombre || !email || !mensaje) {
                e.preventDefault();
                feedback.textContent = "Completá todos los campos obligatorios.";
                feedback.style.color = "red";
            } else if (!valido) {
                e.preventDefault();
                feedback.textContent = "Ingresá un correo electrónico válido.";
                feedback.style.color = "red";
            } else {
                feedback.textContent = "Enviando mensaje...";
                feedback.style.color = "green";
            }
        });
    }
});

