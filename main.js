let productos = [];

const STORAGE_KEY = "carrito_entrega3";

let carrito = cargarCarrito();

const listaProductos = document.querySelector("#listaProductos");
const listaCarrito = document.querySelector("#listaCarrito");
const totalEl = document.querySelector("#total");
const msgEl = document.querySelector("#msg");
const btnVaciar = document.querySelector("#btnVaciar");
const btnFinalizar = document.querySelector("#btnFinalizar");

// Inicio
obtenerProductos();
renderCarrito();
actualizarTotal();

// Traer productos desde DummyJSON API
async function obtenerProductos() {
  try {
    msgEl.textContent = "Cargando relojes...";

    const respuesta = await fetch("https://dummyjson.com/products/category/mens-watches");

    if (!respuesta.ok) {
      throw new Error("No se pudieron cargar los relojes");
    }

    const data = await respuesta.json();

    productos = data.products.map((producto) => ({
      id: producto.id,
      nombre: producto.title,
      precio: Number(producto.price.toFixed(2)),
      imagen: producto.thumbnail,
      categoria: producto.category,
      marca: producto.brand
    }));

    renderProductos();
    msgEl.textContent = "Relojes cargados correctamente.";
  } catch (error) {
    msgEl.textContent = "Error al cargar los relojes.";

    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudieron cargar los relojes"
    });

    console.error(error);
  }
}

// Render productos
function renderProductos() {
  listaProductos.innerHTML = "";

  productos.forEach((p) => {
    const div = document.createElement("div");

    div.innerHTML = `
      <p>
        <img src="${p.imagen}" alt="${p.nombre}" width="80">
      </p>
      <p>${p.nombre}</p>
      <p>Categoría: ${p.categoria}</p>
      <p>Precio: USD ${p.precio}</p>
      <input type="number" min="1" max="5" value="1" id="cant-${p.id}">
      <button data-id="${p.id}">Agregar</button>
    `;

    const btn = div.querySelector("button");
    btn.addEventListener("click", () => agregar(p.id));

    listaProductos.appendChild(div);
  });
}

// Agregar producto
function agregar(id) {
  const input = document.querySelector("#cant-" + id);
  const cantidad = Number(input.value);

  if (Number.isNaN(cantidad) || cantidad < 1 || cantidad > 3) {
    Swal.fire({
      icon: "error",
      title: "Cantidad inválida",
      text: "Debés ingresar una cantidad entre 1 y 3"
    });
    return;
  }

  const producto = productos.find((p) => p.id === id);
  const itemExistente = carrito.find((i) => i.id === id);

  if (!producto) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se encontró el producto seleccionado"
    });
    return;
  }

  if (itemExistente) {
    const nuevaCantidad = itemExistente.cantidad + cantidad;

    if (nuevaCantidad > 5) {
      Swal.fire({
        icon: "warning",
        title: "Límite alcanzado",
        text: "No podés agregar más de 5 unidades del mismo producto"
      });
      return;
    }

    itemExistente.cantidad = nuevaCantidad;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: cantidad
    });
  }

  guardarCarrito();
  renderCarrito();
  actualizarTotal();

  Swal.fire({
    icon: "success",
    title: "Producto agregado",
    text: `${producto.nombre} fue agregado al carrito`,
    timer: 1500,
    showConfirmButton: false
  });
}

// Render carrito
function renderCarrito() {
  if (carrito.length === 0) {
    listaCarrito.textContent = "Todavía no agregaste nada.";
    return;
  }

  listaCarrito.innerHTML = "";

  carrito.forEach((item) => {
    const subtotal = item.precio * item.cantidad;

    const div = document.createElement("div");

    div.innerHTML = `
      <p>
        ${item.nombre} x ${item.cantidad} - Subtotal USD ${subtotal.toFixed(2)}
        <button data-id="${item.id}">X</button>
      </p>
    `;

    const btn = div.querySelector("button");
    btn.addEventListener("click", () => eliminar(item.id));

    listaCarrito.appendChild(div);
  });
}

// Eliminar producto
function eliminar(id) {
  const producto = carrito.find((item) => item.id === id);

  carrito = carrito.filter((item) => item.id !== id);

  guardarCarrito();
  renderCarrito();
  actualizarTotal();

  if (producto) {
    Swal.fire({
      icon: "info",
      title: "Producto eliminado",
      text: `${producto.nombre} fue eliminado del carrito`,
      timer: 1500,
      showConfirmButton: false
    });
  }
}

// Vaciar carrito
btnVaciar.addEventListener("click", () => {
  if (carrito.length === 0) {
    Swal.fire({
      icon: "info",
      title: "Carrito vacío",
      text: "No hay productos para vaciar"
    });
    return;
  }

  Swal.fire({
    icon: "warning",
    title: "¿Vaciar carrito?",
    text: "Se eliminarán todos los productos del carrito",
    showCancelButton: true,
    confirmButtonText: "Sí, vaciar",
    cancelButtonText: "Cancelar"
  }).then((result) => {
    if (result.isConfirmed) {
      carrito = [];
      guardarCarrito();
      renderCarrito();
      actualizarTotal();

      Swal.fire({
        icon: "success",
        title: "Carrito vaciado",
        text: "Se eliminaron todos los productos"
      });
    }
  });
});

// Finalizar compra
btnFinalizar.addEventListener("click", () => {
  if (carrito.length === 0) {
    Swal.fire({
      icon: "info",
      title: "Carrito vacío",
      text: "No hay productos en el carrito"
    });
    return;
  }

  const detalleProductos = carrito
    .map((item) => `${item.nombre} x ${item.cantidad} = USD ${(item.precio * item.cantidad).toFixed(2)}`)
    .join("<br>");

  const total = calcularTotal();

  Swal.fire({
    icon: "success",
    title: "Compra realizada",
    html: `
      <p>Tu compra fue realizada con éxito.</p>
      <p>${detalleProductos}</p>
      <hr>
      <p>Total: USD ${total.toFixed(2)}</p>
    `
  });

  carrito = [];
  guardarCarrito();
  renderCarrito();
  actualizarTotal();
});

// Calcular total
function calcularTotal() {
  return carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
}

// Actualizar total
function actualizarTotal() {
  totalEl.textContent = "USD " + calcularTotal().toFixed(2);
}

// Guardar en localStorage
function guardarCarrito() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

// Cargar desde localStorage
function cargarCarrito() {
  const data = localStorage.getItem(STORAGE_KEY);

  if (!data) {
    return [];
  }

  try {
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}