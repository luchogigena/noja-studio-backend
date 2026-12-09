import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import Usuario from '../models/Usuario.js';
import Producto from '../models/Producto.js';
import Venta from '../models/Venta.js';

// ---------- Datos de ejemplo ----------

const usuarios = [
  { nombre: 'Luciano Gigena', email: 'luciano@nojastudio.com', password: 'Admin1234', rol: 'admin' },
  { nombre: 'Ana Pérez', email: 'ana@example.com', password: 'Cliente1234', rol: 'cliente' },
  { nombre: 'Martín López', email: 'martin@example.com', password: 'Cliente1234', rol: 'cliente' },
];

const productos = [
  {
    nombre: 'Posavasos resina azul',
    descripcion: 'Set de 4 posavasos con efecto oceánico',
    precio: 1500,
    stock: 60,
    categoria: 'producto terminado',
    imagen: 'https://m.media-amazon.com/images/I/71TVzU+f9-L._AC_SL1500_.jpg',
  },
  {
    nombre: 'Vela aromática',
    descripcion: 'Vela aromática de cera de soja',
    precio: 23,
    stock: 40,
    categoria: 'producto terminado',
    imagen: 'https://ausardia.com/cdn/shop/files/vela-aromatica-cierra-los-ojos-y-pide-un-deseo-cera-de-soja-320.webp?v=1778060172',
  },
  {
    nombre: 'Colgante resina efecto geode',
    descripcion: 'Colgante de resina con efecto geode, pieza única hecha a mano',
    precio: 2800,
    stock: 10,
    categoria: 'producto terminado',
    imagen: 'https://www.quimicasnovelda.com/wp-content/uploads/2022/06/manualidades011.jpg',
  },
  {
    nombre: 'Portavelas esférico con flores',
    descripcion: 'Portavelas esférico en resina transparente con flores naturales encapsuladas. Pieza única, ideal para decoración.',
    precio: 3600,
    stock: 7,
    categoria: 'producto terminado',
    imagen: 'https://i5.walmartimages.com/asr/49fbf820-b89c-48af-b43a-d05c5fd4d51c.823588c8b70af87c2ec7bd5fd4bf8f8e.jpeg?odnHeight=717&odnWidth=717&odnBg=FFFFFF',
  },
  {
    nombre: 'Set de pigmentos en polvo',
    descripcion: 'Set de pigmentos en polvo mica de múltiples colores para teñir resina, incluye espátulas mezcladoras',
    precio: 4500,
    stock: 15,
    categoria: 'material',
    imagen: 'https://m.media-amazon.com/images/I/81CdzeObRbL._AC_UF894,1000_QL80_.jpg',
  },
  {
    nombre: 'Set de moldes de silicona',
    descripcion: 'Set de moldes de silicona flexible con distintas formas (corazones, estrellas, hexágonos, geométricos), ideal para piezas pequeñas',
    precio: 3800,
    stock: 18,
    categoria: 'material',
    imagen: 'https://img.joomcdn.net/fc0a9c05849bee92d943c5a65c5c99011b4e8ab6_original.jpeg',
  },
  {
    nombre: 'Workshop: iniciación a la resina epoxi',
    descripcion: 'Clase presencial de 3 horas, incluye materiales, para aprender las técnicas básicas de trabajo con resina',
    precio: 12000,
    stock: 6,
    categoria: 'workshop',
    imagen: 'https://i.imgur.com/rbxwtRl.png',
  },
];

// ---------- Función auxiliar ----------

// Crea una venta con la misma lógica que el controlador:
// guarda el precio unitario, calcula el total y descuenta el stock.
const crearVentaDeEjemplo = async (usuario, items) => {
  let total = 0;
  const renglones = [];

  for (const { producto, cantidad } of items) {
    renglones.push({ producto: producto._id, cantidad, precioUnitario: producto.precio });
    total += producto.precio * cantidad;
    await Producto.findByIdAndUpdate(producto._id, { $inc: { stock: -cantidad } });
  }

  return Venta.create({ usuario: usuario._id, productos: renglones, total });
};

// ---------- Script principal ----------

const seed = async () => {
  try {
    await connectDB();

    // 1. Limpiar la base (esto hace que el seed sea idempotente)
    await Venta.deleteMany({});
    await Producto.deleteMany({});
    await Usuario.deleteMany({});
    console.log('Base de datos limpia');

    // 2. Crear usuarios con la contraseña hasheada
    const usuariosConHash = await Promise.all(
      usuarios.map(async (u) => ({ ...u, password: await bcrypt.hash(u.password, 10) }))
    );
    const [admin, ana, martin] = await Usuario.insertMany(usuariosConHash);
    console.log(`Usuarios creados: ${usuariosConHash.length}`);

    // 3. Crear productos
    const [posavasos, vela, colgante, portavelas, pigmentos, moldes] = await Producto.insertMany(productos);
    console.log(`Productos creados: ${productos.length}`);

    // 4. Crear ventas de ejemplo (descuentan stock)
    await crearVentaDeEjemplo(ana, [
      { producto: posavasos, cantidad: 2 },
      { producto: vela, cantidad: 3 },
    ]);
    await crearVentaDeEjemplo(martin, [
      { producto: pigmentos, cantidad: 1 },
      { producto: moldes, cantidad: 1 },
    ]);
    await crearVentaDeEjemplo(ana, [{ producto: colgante, cantidad: 1 }]);
    console.log('Ventas creadas: 3');

    console.log('Seed completado. Admin de prueba: luciano@nojastudio.com / Admin1234');
  } catch (error) {
    console.error('Error en el seed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();