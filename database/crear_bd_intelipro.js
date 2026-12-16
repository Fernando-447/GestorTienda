// ============================================================================
//  Comercializadora InteliPro · Base de datos GestorTiendaNoSQL (MongoDB)
//  Script para mongosh: crea las colecciones con sus reglas de validación,
//  carga los datos de prueba y crea los índices que usa la aplicación web.
//
//  Archivo generado con `npm run generar-mongosh` (carpeta /server).
//  No lo edites a mano: cambia server/src/db/seedData.js o esquemas.js y regénéralo.
//
//  Cómo ejecutarlo (desde la raíz del proyecto):
//    Local:  mongosh --file database/crear_bd_intelipro.js
//    Atlas:  mongosh "mongodb+srv://USUARIO:CLAVE@cluster.xxxxx.mongodb.net" --file database/crear_bd_intelipro.js
//    Dentro de mongosh:  load("database/crear_bd_intelipro.js")
//
//  Contraseña de todas las cuentas de prueba: InteliPro2026!
// ============================================================================

const NOMBRE_BD = 'GestorTiendaNoSQL';
// Cambia a true para BORRAR la base existente y crearla de nuevo desde cero.
const REINICIAR = false;

const bd = db.getSiblingDB(NOMBRE_BD);

if (REINICIAR) {
  bd.dropDatabase();
  print('· Base anterior eliminada.');
} else if (bd.getCollectionNames().some((c) => bd.getCollection(c).estimatedDocumentCount() > 0)) {
  print('✗ La base ' + NOMBRE_BD + ' ya tiene datos. Pon REINICIAR = true para recrearla, o usa');
  print('  `npm run upgrade-db` si quieres conservar los datos que ya cargaron en la Unidad 2.');
  throw new Error('Base no vacía: no se hizo ningún cambio.');
}

// ─── 1. Colecciones con reglas de validación ($jsonSchema) ─────────────────
const ESQUEMAS = {
  "tiendas": {
    "bsonType": "object",
    "required": [
      "_id",
      "nombre",
      "activa",
      "ciudad",
      "zona"
    ],
    "properties": {
      "_id": {
        "bsonType": "number"
      },
      "nombre": {
        "bsonType": "string"
      },
      "telefono": {
        "bsonType": "string"
      },
      "activa": {
        "bsonType": "bool"
      },
      "direccion": {
        "bsonType": "object"
      },
      "ciudad": {
        "bsonType": [
          "object",
          "null"
        ],
        "required": [
          "idCiudad",
          "nombre"
        ],
        "properties": {
          "idCiudad": {
            "bsonType": "number"
          },
          "nombre": {
            "bsonType": "string"
          },
          "estado": {
            "bsonType": "string"
          }
        }
      },
      "zona": {
        "bsonType": "object",
        "required": [
          "idZona",
          "nombre",
          "pctComision"
        ],
        "properties": {
          "idZona": {
            "bsonType": "number"
          },
          "nombre": {
            "bsonType": "string"
          },
          "pctComision": {
            "bsonType": "number",
            "minimum": 0,
            "maximum": 100
          }
        }
      }
    }
  },
  "proveedores": {
    "bsonType": "object",
    "required": [
      "_id",
      "nombre"
    ],
    "properties": {
      "_id": {
        "bsonType": "number"
      },
      "nombre": {
        "bsonType": "string"
      },
      "telefono": {
        "bsonType": "string"
      },
      "correo": {
        "bsonType": "string"
      },
      "ciudad": {
        "bsonType": [
          "object",
          "null"
        ],
        "required": [
          "idCiudad",
          "nombre"
        ],
        "properties": {
          "idCiudad": {
            "bsonType": "number"
          },
          "nombre": {
            "bsonType": "string"
          },
          "estado": {
            "bsonType": "string"
          }
        }
      }
    }
  },
  "productos": {
    "bsonType": "object",
    "required": [
      "_id",
      "nombre",
      "precioVenta",
      "activo",
      "categoria"
    ],
    "properties": {
      "_id": {
        "bsonType": "number"
      },
      "nombre": {
        "bsonType": "string"
      },
      "descripcion": {
        "bsonType": "string"
      },
      "precioVenta": {
        "bsonType": "number",
        "minimum": 0
      },
      "activo": {
        "bsonType": "bool"
      },
      "categoria": {
        "bsonType": "object",
        "required": [
          "idCategoria",
          "nombre"
        ],
        "properties": {
          "idCategoria": {
            "bsonType": "number"
          },
          "nombre": {
            "bsonType": "string"
          }
        }
      },
      "proveedor": {
        "bsonType": "object",
        "required": [
          "idProveedor",
          "nombre"
        ],
        "properties": {
          "idProveedor": {
            "bsonType": "number"
          },
          "nombre": {
            "bsonType": "string"
          }
        }
      },
      "clasificacion": {
        "enum": [
          "Baja",
          "Media",
          "Alta",
          "Muy alta",
          null
        ]
      },
      "imagen": {
        "bsonType": "string"
      }
    }
  },
  "empleados": {
    "bsonType": "object",
    "required": [
      "_id",
      "nombreCompleto",
      "esVendedor",
      "activo",
      "idTienda"
    ],
    "properties": {
      "_id": {
        "bsonType": "number"
      },
      "nombre": {
        "bsonType": "object",
        "required": [
          "nombre"
        ],
        "properties": {
          "nombre": {
            "bsonType": "string"
          },
          "apellidoPaterno": {
            "bsonType": [
              "string",
              "null"
            ]
          },
          "apellidoMaterno": {
            "bsonType": [
              "string",
              "null"
            ]
          }
        }
      },
      "nombreCompleto": {
        "bsonType": "string"
      },
      "correo": {
        "bsonType": [
          "string",
          "null"
        ]
      },
      "telefonos": {
        "bsonType": "array",
        "items": {
          "bsonType": "string"
        }
      },
      "puesto": {
        "bsonType": "string"
      },
      "esVendedor": {
        "bsonType": "bool"
      },
      "fechaContratacion": {
        "bsonType": "date"
      },
      "activo": {
        "bsonType": "bool"
      },
      "idTienda": {
        "bsonType": "number"
      }
    }
  },
  "clientes": {
    "bsonType": "object",
    "required": [
      "_id",
      "nombreCompleto",
      "activo"
    ],
    "properties": {
      "_id": {
        "bsonType": "number"
      },
      "nombre": {
        "bsonType": "object",
        "required": [
          "nombre"
        ],
        "properties": {
          "nombre": {
            "bsonType": "string"
          },
          "apellidoPaterno": {
            "bsonType": [
              "string",
              "null"
            ]
          },
          "apellidoMaterno": {
            "bsonType": [
              "string",
              "null"
            ]
          }
        }
      },
      "nombreCompleto": {
        "bsonType": "string"
      },
      "correo": {
        "bsonType": [
          "string",
          "null"
        ]
      },
      "telefonos": {
        "bsonType": "array",
        "items": {
          "bsonType": "string"
        }
      },
      "direccion": {
        "bsonType": [
          "string",
          "null"
        ]
      },
      "ciudad": {
        "bsonType": [
          "object",
          "null"
        ],
        "required": [
          "idCiudad",
          "nombre"
        ],
        "properties": {
          "idCiudad": {
            "bsonType": "number"
          },
          "nombre": {
            "bsonType": "string"
          },
          "estado": {
            "bsonType": "string"
          }
        }
      },
      "fechaRegistro": {
        "bsonType": "date"
      },
      "activo": {
        "bsonType": "bool"
      },
      "nivel": {
        "enum": [
          "Básico",
          "Frecuente",
          "Preferente",
          "VIP",
          null
        ]
      },
      "esPublicoGeneral": {
        "bsonType": "bool"
      }
    }
  },
  "usuarios": {
    "bsonType": "object",
    "required": [
      "_id",
      "correo",
      "nombre",
      "rol",
      "passwordHash",
      "activo"
    ],
    "properties": {
      "_id": {
        "bsonType": "number"
      },
      "correo": {
        "bsonType": "string"
      },
      "nombre": {
        "bsonType": "string"
      },
      "rol": {
        "enum": [
          "cliente",
          "vendedor",
          "gerente",
          "admin"
        ]
      },
      "passwordHash": {
        "bsonType": "string"
      },
      "idCliente": {
        "bsonType": [
          "number",
          "null"
        ]
      },
      "idEmpleado": {
        "bsonType": [
          "number",
          "null"
        ]
      },
      "idTienda": {
        "bsonType": "number"
      },
      "activo": {
        "bsonType": "bool"
      }
    }
  },
  "inventario": {
    "bsonType": "object",
    "required": [
      "_id",
      "idTienda",
      "idProducto",
      "existencia",
      "stockMinimo"
    ],
    "properties": {
      "_id": {
        "bsonType": "string"
      },
      "idTienda": {
        "bsonType": "number"
      },
      "idProducto": {
        "bsonType": "number"
      },
      "existencia": {
        "bsonType": "number",
        "minimum": 0
      },
      "existenciaInicial": {
        "bsonType": "number"
      },
      "stockMinimo": {
        "bsonType": "number",
        "minimum": 0
      },
      "fechaActualiza": {
        "bsonType": "date"
      }
    }
  },
  "ventas": {
    "bsonType": "object",
    "required": [
      "_id",
      "numComprobante",
      "fecha",
      "tipoVenta",
      "cliente",
      "tienda",
      "formaPago",
      "detalle",
      "subtotal",
      "impuesto",
      "monto"
    ],
    "properties": {
      "_id": {
        "bsonType": "number"
      },
      "numComprobante": {
        "bsonType": "string",
        "pattern": "^INT-[0-9]{4}-[0-9]{6}$"
      },
      "fecha": {
        "bsonType": "date"
      },
      "tipoVenta": {
        "enum": [
          "En linea",
          "Fisica"
        ]
      },
      "cliente": {
        "bsonType": "object",
        "required": [
          "idCliente",
          "nombre"
        ],
        "properties": {
          "idCliente": {
            "bsonType": "number"
          },
          "nombre": {
            "bsonType": "string"
          }
        }
      },
      "vendedor": {
        "bsonType": [
          "object",
          "null"
        ],
        "required": [
          "idEmpleado",
          "nombre"
        ],
        "properties": {
          "idEmpleado": {
            "bsonType": "number"
          },
          "nombre": {
            "bsonType": "string"
          }
        }
      },
      "tienda": {
        "bsonType": "object",
        "required": [
          "idTienda",
          "nombre"
        ],
        "properties": {
          "idTienda": {
            "bsonType": "number"
          },
          "nombre": {
            "bsonType": "string"
          }
        }
      },
      "formaPago": {
        "enum": [
          "Tarjeta",
          "Efectivo",
          "Transferencia"
        ]
      },
      "pago": {
        "bsonType": "object"
      },
      "detalle": {
        "bsonType": "array",
        "minItems": 1,
        "items": {
          "bsonType": "object",
          "required": [
            "idProducto",
            "nombre",
            "cantidad",
            "precioUnitario",
            "subtotal"
          ],
          "properties": {
            "idProducto": {
              "bsonType": "number"
            },
            "nombre": {
              "bsonType": "string"
            },
            "cantidad": {
              "bsonType": "number",
              "minimum": 1
            },
            "precioUnitario": {
              "bsonType": "number",
              "minimum": 0
            },
            "subtotal": {
              "bsonType": "number",
              "minimum": 0
            }
          }
        }
      },
      "subtotal": {
        "bsonType": "number",
        "minimum": 0
      },
      "impuesto": {
        "bsonType": "number",
        "minimum": 0
      },
      "monto": {
        "bsonType": "number",
        "minimum": 0
      }
    }
  },
  "estadisticasTiendas": {
    "bsonType": "object",
    "required": [
      "tienda",
      "periodo",
      "fechaGeneracion",
      "montoVentaGlobal"
    ],
    "properties": {
      "tienda": {
        "bsonType": "object",
        "required": [
          "idTienda",
          "nombre"
        ],
        "properties": {
          "idTienda": {
            "bsonType": "number"
          },
          "nombre": {
            "bsonType": "string"
          }
        }
      },
      "periodo": {
        "bsonType": "object",
        "required": [
          "fechaInicio",
          "fechaFin"
        ],
        "properties": {
          "fechaInicio": {
            "bsonType": "date"
          },
          "fechaFin": {
            "bsonType": "date"
          }
        }
      },
      "fechaGeneracion": {
        "bsonType": "date"
      },
      "montoVentaGlobal": {
        "bsonType": "number"
      }
    }
  },
  "contadores": {
    "bsonType": "object",
    "required": [
      "_id",
      "seq"
    ],
    "properties": {
      "_id": {
        "bsonType": "string"
      },
      "seq": {
        "bsonType": "number"
      }
    }
  }
};

for (const [nombre, esquema] of Object.entries(ESQUEMAS)) {
  const opciones = { validator: { $jsonSchema: esquema }, validationLevel: 'moderate', validationAction: 'error' };
  if (bd.getCollectionNames().includes(nombre)) {
    bd.runCommand({ collMod: nombre, ...opciones });
  } else {
    bd.createCollection(nombre, opciones);
  }
}
print('✓ Colecciones creadas: ' + Object.keys(ESQUEMAS).join(', '));

// ─── 2. Datos ──────────────────────────────────────────────────────────────
// tiendas: 10 documentos
bd.tiendas.insertMany([
  {
    "_id": 1,
    "nombre": "InteliPro Monterrey Valle",
    "direccion": {
      "calle": "Av. Gómez Morín",
      "numero": "955",
      "colonia": "Del Valle",
      "codigoPostal": "66220"
    },
    "telefono": "81-8356-1010",
    "activa": true,
    "ciudad": {
      "idCiudad": 1,
      "nombre": "Monterrey",
      "estado": "Nuevo León"
    },
    "zona": {
      "idZona": 1,
      "nombre": "Norte",
      "pctComision": 5
    }
  },
  {
    "_id": 2,
    "nombre": "InteliPro CDMX Polanco",
    "direccion": {
      "calle": "Av. Masaryk",
      "numero": "412",
      "colonia": "Polanco",
      "codigoPostal": "11560"
    },
    "telefono": "55-5280-2020",
    "activa": true,
    "ciudad": {
      "idCiudad": 2,
      "nombre": "Ciudad de México",
      "estado": "CDMX"
    },
    "zona": {
      "idZona": 2,
      "nombre": "Centro",
      "pctComision": 4
    }
  },
  {
    "_id": 3,
    "nombre": "InteliPro Guadalajara Andares",
    "direccion": {
      "calle": "Blvd. Puerta de Hierro",
      "numero": "4965",
      "colonia": "Zapopan",
      "codigoPostal": "45116"
    },
    "telefono": "33-3611-3030",
    "activa": true,
    "ciudad": {
      "idCiudad": 3,
      "nombre": "Guadalajara",
      "estado": "Jalisco"
    },
    "zona": {
      "idZona": 3,
      "nombre": "Occidente",
      "pctComision": 4.5
    }
  },
  {
    "_id": 4,
    "nombre": "InteliPro León Campestre",
    "direccion": {
      "calle": "Blvd. Campestre",
      "numero": "2150",
      "colonia": "Lomas del Campestre",
      "codigoPostal": "37150"
    },
    "telefono": "477-717-4040",
    "activa": true,
    "ciudad": {
      "idCiudad": 4,
      "nombre": "León",
      "estado": "Guanajuato"
    },
    "zona": {
      "idZona": 4,
      "nombre": "Bajío",
      "pctComision": 4.5
    }
  },
  {
    "_id": 5,
    "nombre": "InteliPro Querétaro Antea",
    "direccion": {
      "calle": "Carr. Querétaro-SLP",
      "numero": "12401",
      "colonia": "Jurica",
      "codigoPostal": "76100"
    },
    "telefono": "442-218-5050",
    "activa": true,
    "ciudad": {
      "idCiudad": 5,
      "nombre": "Querétaro",
      "estado": "Querétaro"
    },
    "zona": {
      "idZona": 4,
      "nombre": "Bajío",
      "pctComision": 4.5
    }
  },
  {
    "_id": 6,
    "nombre": "InteliPro Puebla Angelópolis",
    "direccion": {
      "calle": "Blvd. del Niño Poblano",
      "numero": "2510",
      "colonia": "Concepción",
      "codigoPostal": "72197"
    },
    "telefono": "222-225-6060",
    "activa": true,
    "ciudad": {
      "idCiudad": 6,
      "nombre": "Puebla",
      "estado": "Puebla"
    },
    "zona": {
      "idZona": 2,
      "nombre": "Centro",
      "pctComision": 4
    }
  },
  {
    "_id": 7,
    "nombre": "InteliPro Mérida Altabrisa",
    "direccion": {
      "calle": "Calle 7",
      "numero": "451",
      "colonia": "Altabrisa",
      "codigoPostal": "97130"
    },
    "telefono": "999-943-7070",
    "activa": true,
    "ciudad": {
      "idCiudad": 7,
      "nombre": "Mérida",
      "estado": "Yucatán"
    },
    "zona": {
      "idZona": 5,
      "nombre": "Sureste",
      "pctComision": 5.5
    }
  },
  {
    "_id": 8,
    "nombre": "InteliPro Tijuana Río",
    "direccion": {
      "calle": "Paseo de los Héroes",
      "numero": "9211",
      "colonia": "Zona Urbana Río",
      "codigoPostal": "22010"
    },
    "telefono": "664-634-8080",
    "activa": true,
    "ciudad": {
      "idCiudad": 8,
      "nombre": "Tijuana",
      "estado": "Baja California"
    },
    "zona": {
      "idZona": 1,
      "nombre": "Norte",
      "pctComision": 5
    }
  },
  {
    "_id": 9,
    "nombre": "InteliPro Cancún Marina",
    "direccion": {
      "calle": "Blvd. Kukulcán",
      "numero": "Km 1.5",
      "colonia": "Puerto Cancún",
      "codigoPostal": "77500"
    },
    "telefono": "998-884-9090",
    "activa": true,
    "ciudad": {
      "idCiudad": 9,
      "nombre": "Cancún",
      "estado": "Quintana Roo"
    },
    "zona": {
      "idZona": 5,
      "nombre": "Sureste",
      "pctComision": 5.5
    }
  },
  {
    "_id": 10,
    "nombre": "InteliPro San Luis Lomas",
    "direccion": {
      "calle": "Av. Sierra Leona",
      "numero": "360",
      "colonia": "Lomas 3ra Secc.",
      "codigoPostal": "78216"
    },
    "telefono": "444-825-0101",
    "activa": true,
    "ciudad": {
      "idCiudad": 10,
      "nombre": "San Luis Potosí",
      "estado": "SLP"
    },
    "zona": {
      "idZona": 4,
      "nombre": "Bajío",
      "pctComision": 4.5
    }
  }
]);
print('✓ tiendas: ' + bd.tiendas.countDocuments() + ' documentos');

// proveedores: 5 documentos
bd.proveedores.insertMany([
  {
    "_id": 1,
    "nombre": "TecnoImport México",
    "telefono": "55-4000-1100",
    "correo": "contacto@tecnoimport.mx",
    "ciudad": {
      "idCiudad": 2,
      "nombre": "Ciudad de México",
      "estado": "CDMX"
    }
  },
  {
    "_id": 2,
    "nombre": "AudioLab Distribución",
    "telefono": "33-3800-2200",
    "correo": "ventas@audiolab.mx",
    "ciudad": {
      "idCiudad": 3,
      "nombre": "Guadalajara",
      "estado": "Jalisco"
    }
  },
  {
    "_id": 3,
    "nombre": "NorteDigital Mayorista",
    "telefono": "81-8100-3300",
    "correo": "ordenes@nortedigital.mx",
    "ciudad": {
      "idCiudad": 1,
      "nombre": "Monterrey",
      "estado": "Nuevo León"
    }
  },
  {
    "_id": 4,
    "nombre": "DomoSmart Bajío",
    "telefono": "477-700-4400",
    "correo": "suministros@domosmart.mx",
    "ciudad": {
      "idCiudad": 4,
      "nombre": "León",
      "estado": "Guanajuato"
    }
  },
  {
    "_id": 5,
    "nombre": "NetCore Infraestructura",
    "telefono": "442-200-5500",
    "correo": "canal@netcore.mx",
    "ciudad": {
      "idCiudad": 5,
      "nombre": "Querétaro",
      "estado": "Querétaro"
    }
  }
]);
print('✓ proveedores: ' + bd.proveedores.countDocuments() + ' documentos');

// productos: 18 documentos
bd.productos.insertMany([
  {
    "_id": 1,
    "nombre": "Laptop ProBook G14 OLED",
    "descripcion": "Ultrabook 14\" OLED 2.8K, Ryzen 7, 16GB RAM y SSD NVMe de 1TB con chasis de aluminio.",
    "precioVenta": 21490,
    "activo": true,
    "categoria": {
      "idCategoria": 1,
      "nombre": "Cómputo"
    },
    "proveedor": {
      "idProveedor": 1,
      "nombre": "TecnoImport México"
    },
    "clasificacion": "Muy alta",
    "imagen": "/images/products/prod-1.svg"
  },
  {
    "_id": 2,
    "nombre": "Monitor Curvo Ultrawide 34\"",
    "descripcion": "Panel WQHD 144Hz USB-C Power Delivery 90W ideal para análisis y productividad.",
    "precioVenta": 11290,
    "activo": true,
    "categoria": {
      "idCategoria": 1,
      "nombre": "Cómputo"
    },
    "proveedor": {
      "idProveedor": 3,
      "nombre": "NorteDigital Mayorista"
    },
    "clasificacion": "Alta",
    "imagen": "/images/products/prod-2.svg"
  },
  {
    "_id": 3,
    "nombre": "Mini PC Workstation M4",
    "descripcion": "Estación compacta de alto rendimiento con doble HDMI 2.1 y Wi-Fi 6E integrado.",
    "precioVenta": 14850,
    "activo": true,
    "categoria": {
      "idCategoria": 1,
      "nombre": "Cómputo"
    },
    "proveedor": {
      "idProveedor": 1,
      "nombre": "TecnoImport México"
    },
    "clasificacion": "Media",
    "imagen": "/images/products/prod-3.svg"
  },
  {
    "_id": 4,
    "nombre": "Tablet Studio Pen 12.4\"",
    "descripcion": "Pantalla antirreflejo 120Hz con lápiz magnético de baja latencia incluido.",
    "precioVenta": 9790,
    "activo": true,
    "categoria": {
      "idCategoria": 1,
      "nombre": "Cómputo"
    },
    "proveedor": {
      "idProveedor": 3,
      "nombre": "NorteDigital Mayorista"
    },
    "clasificacion": "Alta",
    "imagen": "/images/products/prod-4.svg"
  },
  {
    "_id": 5,
    "nombre": "Audífonos ANC Studio Pro",
    "descripcion": "Cancelación activa híbrida de ruido hasta 45dB, 40h de batería y audio espacial.",
    "precioVenta": 4290,
    "activo": true,
    "categoria": {
      "idCategoria": 2,
      "nombre": "Audio y Video"
    },
    "proveedor": {
      "idProveedor": 2,
      "nombre": "AudioLab Distribución"
    },
    "clasificacion": "Muy alta",
    "imagen": "/images/products/prod-5.svg"
  },
  {
    "_id": 6,
    "nombre": "Barra de Sonido Dolby Atmos",
    "descripcion": "Sistema 3.1.2 canales con subwoofer inalámbrico y calibración acústica automática.",
    "precioVenta": 6890,
    "activo": true,
    "categoria": {
      "idCategoria": 2,
      "nombre": "Audio y Video"
    },
    "proveedor": {
      "idProveedor": 2,
      "nombre": "AudioLab Distribución"
    },
    "clasificacion": "Alta",
    "imagen": "/images/products/prod-6.svg"
  },
  {
    "_id": 7,
    "nombre": "Micrófono Podcast USB-XLR",
    "descripcion": "Cápsula dinámica cardioide con filtro antipop integrado y monitoreo sin latencia.",
    "precioVenta": 2650,
    "activo": true,
    "categoria": {
      "idCategoria": 2,
      "nombre": "Audio y Video"
    },
    "proveedor": {
      "idProveedor": 2,
      "nombre": "AudioLab Distribución"
    },
    "clasificacion": "Media",
    "imagen": "/images/products/prod-7.svg"
  },
  {
    "_id": 8,
    "nombre": "Webcam 4K HDR Autoframe",
    "descripcion": "Sensor Sony CMOS 4K con enfoque automático dual y micrófonos estéreo.",
    "precioVenta": 2190,
    "activo": true,
    "categoria": {
      "idCategoria": 2,
      "nombre": "Audio y Video"
    },
    "proveedor": {
      "idProveedor": 1,
      "nombre": "TecnoImport México"
    },
    "clasificacion": "Alta",
    "imagen": "/images/products/prod-8.svg"
  },
  {
    "_id": 9,
    "nombre": "Hub Domótico Matter Central",
    "descripcion": "Controlador Zigbee, Thread y Matter para automatización completa del hogar.",
    "precioVenta": 1890,
    "activo": true,
    "categoria": {
      "idCategoria": 3,
      "nombre": "Hogar Inteligente"
    },
    "proveedor": {
      "idProveedor": 4,
      "nombre": "DomoSmart Bajío"
    },
    "clasificacion": "Media",
    "imagen": "/images/products/prod-9.svg"
  },
  {
    "_id": 10,
    "nombre": "Cámara Seguridad 2K Pan-Tilt",
    "descripcion": "Visión nocturna a color, detección inteligente de personas y cifrado local.",
    "precioVenta": 1450,
    "activo": true,
    "categoria": {
      "idCategoria": 3,
      "nombre": "Hogar Inteligente"
    },
    "proveedor": {
      "idProveedor": 4,
      "nombre": "DomoSmart Bajío"
    },
    "clasificacion": "Muy alta",
    "imagen": "/images/products/prod-10.svg"
  },
  {
    "_id": 11,
    "nombre": "Cerradura Biométrica Wi-Fi",
    "descripcion": "Apertura por huella dactilar, PIN temporal, NFC y llave mecánica de respaldo.",
    "precioVenta": 3990,
    "activo": true,
    "categoria": {
      "idCategoria": 3,
      "nombre": "Hogar Inteligente"
    },
    "proveedor": {
      "idProveedor": 4,
      "nombre": "DomoSmart Bajío"
    },
    "clasificacion": "Alta",
    "imagen": "/images/products/prod-11.svg"
  },
  {
    "_id": 12,
    "nombre": "Kit Focos RGBW Smart (x4)",
    "descripcion": "Iluminación regulable 16M colores compatible con Alexa, Google Home y Apple Home.",
    "precioVenta": 1120,
    "activo": true,
    "categoria": {
      "idCategoria": 3,
      "nombre": "Hogar Inteligente"
    },
    "proveedor": {
      "idProveedor": 4,
      "nombre": "DomoSmart Bajío"
    },
    "clasificacion": "Baja",
    "imagen": "/images/products/prod-12.svg"
  },
  {
    "_id": 13,
    "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
    "descripcion": "Cobertura hasta 420m² con puertos 2.5Gbps y protección de red en tiempo real.",
    "precioVenta": 5490,
    "activo": true,
    "categoria": {
      "idCategoria": 4,
      "nombre": "Redes y Conectividad"
    },
    "proveedor": {
      "idProveedor": 5,
      "nombre": "NetCore Infraestructura"
    },
    "clasificacion": "Muy alta",
    "imagen": "/images/products/prod-13.svg"
  },
  {
    "_id": 14,
    "nombre": "Switch Administrable 8P PoE+",
    "descripcion": "8 puertos Gigabit PoE+ de 120W en gabinete metálico silencioso sin ventilador.",
    "precioVenta": 2890,
    "activo": true,
    "categoria": {
      "idCategoria": 4,
      "nombre": "Redes y Conectividad"
    },
    "proveedor": {
      "idProveedor": 5,
      "nombre": "NetCore Infraestructura"
    },
    "clasificacion": "Baja",
    "imagen": "/images/products/prod-14.svg"
  },
  {
    "_id": 15,
    "nombre": "NAS Cloud 2 Bahías Gigabit",
    "descripcion": "Servidor personal de respaldo en nube privada con RAID 1 y acceso remoto cifrado.",
    "precioVenta": 6250,
    "activo": true,
    "categoria": {
      "idCategoria": 4,
      "nombre": "Redes y Conectividad"
    },
    "proveedor": {
      "idProveedor": 5,
      "nombre": "NetCore Infraestructura"
    },
    "clasificacion": "Media",
    "imagen": "/images/products/prod-15.svg"
  },
  {
    "_id": 16,
    "nombre": "Teclado Mecánico Low-Profile",
    "descripcion": "Switches táctiles silenciosos, triple conectividad Bluetooth/2.4GHz y aluminio.",
    "precioVenta": 2390,
    "activo": true,
    "categoria": {
      "idCategoria": 5,
      "nombre": "Accesorios Pro"
    },
    "proveedor": {
      "idProveedor": 3,
      "nombre": "NorteDigital Mayorista"
    },
    "clasificacion": "Muy alta",
    "imagen": "/images/products/prod-16.svg"
  },
  {
    "_id": 17,
    "nombre": "Mouse Ergonómico Precision 8K",
    "descripcion": "Rueda electromagnética de alta velocidad y carga rápida USB-C hasta 70 días.",
    "precioVenta": 1790,
    "activo": true,
    "categoria": {
      "idCategoria": 5,
      "nombre": "Accesorios Pro"
    },
    "proveedor": {
      "idProveedor": 3,
      "nombre": "NorteDigital Mayorista"
    },
    "clasificacion": "Alta",
    "imagen": "/images/products/prod-17.svg"
  },
  {
    "_id": 18,
    "nombre": "Dock Thunderbolt 11-en-1",
    "descripcion": "Expansión profesional con doble salida 4K, Ethernet 2.5G, lector SD y carga 100W.",
    "precioVenta": 3190,
    "activo": true,
    "categoria": {
      "idCategoria": 5,
      "nombre": "Accesorios Pro"
    },
    "proveedor": {
      "idProveedor": 1,
      "nombre": "TecnoImport México"
    },
    "clasificacion": "Baja",
    "imagen": "/images/products/prod-18.svg"
  }
]);
print('✓ productos: ' + bd.productos.countDocuments() + ' documentos');

// empleados: 12 documentos
bd.empleados.insertMany([
  {
    "_id": 1,
    "nombre": {
      "nombre": "Verónica",
      "apellidoPaterno": "Salazar",
      "apellidoMaterno": "Méndez"
    },
    "nombreCompleto": "Verónica Salazar Méndez",
    "correo": "vendedor.mty@intelipro.mx",
    "telefonos": [
      "81-1100-0001"
    ],
    "puesto": "Asesor de Ventas",
    "esVendedor": true,
    "fechaContratacion": ISODate("2023-03-15T00:00:00.000Z"),
    "activo": true,
    "idTienda": 1
  },
  {
    "_id": 2,
    "nombre": {
      "nombre": "Carlos",
      "apellidoPaterno": "Herrera",
      "apellidoMaterno": "Ríos"
    },
    "nombreCompleto": "Carlos Herrera Ríos",
    "correo": "vendedor.cdmx@intelipro.mx",
    "telefonos": [
      "55-1100-0002"
    ],
    "puesto": "Asesor de Ventas",
    "esVendedor": true,
    "fechaContratacion": ISODate("2023-06-01T00:00:00.000Z"),
    "activo": true,
    "idTienda": 2
  },
  {
    "_id": 3,
    "nombre": {
      "nombre": "Sofía",
      "apellidoPaterno": "Navarro",
      "apellidoMaterno": "Cruz"
    },
    "nombreCompleto": "Sofía Navarro Cruz",
    "correo": "vendedor.gdl@intelipro.mx",
    "telefonos": [
      "33-1100-0003"
    ],
    "puesto": "Asesor de Ventas",
    "esVendedor": true,
    "fechaContratacion": ISODate("2023-08-20T00:00:00.000Z"),
    "activo": true,
    "idTienda": 3
  },
  {
    "_id": 4,
    "nombre": {
      "nombre": "Diego",
      "apellidoPaterno": "Vázquez",
      "apellidoMaterno": "Luna"
    },
    "nombreCompleto": "Diego Vázquez Luna",
    "correo": "vendedor.leon@intelipro.mx",
    "telefonos": [
      "477-110-0004"
    ],
    "puesto": "Asesor de Ventas",
    "esVendedor": true,
    "fechaContratacion": ISODate("2024-01-10T00:00:00.000Z"),
    "activo": true,
    "idTienda": 4
  },
  {
    "_id": 5,
    "nombre": {
      "nombre": "Mariana",
      "apellidoPaterno": "Ortega",
      "apellidoMaterno": "Paredes"
    },
    "nombreCompleto": "Mariana Ortega Paredes",
    "correo": "vendedor.qro@intelipro.mx",
    "telefonos": [
      "442-110-0005"
    ],
    "puesto": "Asesor de Ventas",
    "esVendedor": true,
    "fechaContratacion": ISODate("2024-02-14T00:00:00.000Z"),
    "activo": true,
    "idTienda": 5
  },
  {
    "_id": 6,
    "nombre": {
      "nombre": "Andrés",
      "apellidoPaterno": "Castro",
      "apellidoMaterno": "Silva"
    },
    "nombreCompleto": "Andrés Castro Silva",
    "correo": "vendedor.pue@intelipro.mx",
    "telefonos": [
      "222-110-0006"
    ],
    "puesto": "Asesor de Ventas",
    "esVendedor": true,
    "fechaContratacion": ISODate("2024-03-01T00:00:00.000Z"),
    "activo": true,
    "idTienda": 6
  },
  {
    "_id": 7,
    "nombre": {
      "nombre": "Valeria",
      "apellidoPaterno": "Pech",
      "apellidoMaterno": "Gómez"
    },
    "nombreCompleto": "Valeria Pech Gómez",
    "correo": "vendedor.mid@intelipro.mx",
    "telefonos": [
      "999-110-0007"
    ],
    "puesto": "Asesor de Ventas",
    "esVendedor": true,
    "fechaContratacion": ISODate("2024-04-18T00:00:00.000Z"),
    "activo": true,
    "idTienda": 7
  },
  {
    "_id": 8,
    "nombre": {
      "nombre": "Ricardo",
      "apellidoPaterno": "Ibarra",
      "apellidoMaterno": "Soto"
    },
    "nombreCompleto": "Ricardo Ibarra Soto",
    "correo": "vendedor.tij@intelipro.mx",
    "telefonos": [
      "664-110-0008"
    ],
    "puesto": "Asesor de Ventas",
    "esVendedor": true,
    "fechaContratacion": ISODate("2024-05-05T00:00:00.000Z"),
    "activo": true,
    "idTienda": 8
  },
  {
    "_id": 9,
    "nombre": {
      "nombre": "Lucía",
      "apellidoPaterno": "Reyes",
      "apellidoMaterno": "Morales"
    },
    "nombreCompleto": "Lucía Reyes Morales",
    "correo": "vendedor.cun@intelipro.mx",
    "telefonos": [
      "998-110-0009"
    ],
    "puesto": "Asesor de Ventas",
    "esVendedor": true,
    "fechaContratacion": ISODate("2024-07-01T00:00:00.000Z"),
    "activo": true,
    "idTienda": 9
  },
  {
    "_id": 10,
    "nombre": {
      "nombre": "Jorge",
      "apellidoPaterno": "Medina",
      "apellidoMaterno": "Flores"
    },
    "nombreCompleto": "Jorge Medina Flores",
    "correo": "vendedor.slp@intelipro.mx",
    "telefonos": [
      "444-110-0010"
    ],
    "puesto": "Asesor de Ventas",
    "esVendedor": true,
    "fechaContratacion": ISODate("2024-08-12T00:00:00.000Z"),
    "activo": true,
    "idTienda": 10
  },
  {
    "_id": 11,
    "nombre": {
      "nombre": "Roberto",
      "apellidoPaterno": "Mendoza",
      "apellidoMaterno": "Garza"
    },
    "nombreCompleto": "Roberto Mendoza Garza",
    "correo": "gerente.mty@intelipro.mx",
    "telefonos": [
      "81-9900-1000"
    ],
    "puesto": "Gerente de Tienda",
    "esVendedor": false,
    "fechaContratacion": ISODate("2022-01-15T00:00:00.000Z"),
    "activo": true,
    "idTienda": 1
  },
  {
    "_id": 12,
    "nombre": {
      "nombre": "Elena",
      "apellidoPaterno": "Torres",
      "apellidoMaterno": "Vega"
    },
    "nombreCompleto": "Elena Torres Vega",
    "correo": "admin@intelipro.mx",
    "telefonos": [
      "55-9900-2000"
    ],
    "puesto": "Directora Administrativa",
    "esVendedor": false,
    "fechaContratacion": ISODate("2021-05-10T00:00:00.000Z"),
    "activo": true,
    "idTienda": 2
  }
]);
print('✓ empleados: ' + bd.empleados.countDocuments() + ' documentos');

// clientes: 6 documentos
bd.clientes.insertMany([
  {
    "_id": 1,
    "nombre": {
      "nombre": "Daniel",
      "apellidoPaterno": "Ramírez",
      "apellidoMaterno": "Ochoa"
    },
    "nombreCompleto": "Daniel Ramírez Ochoa",
    "correo": "cliente@intelipro.mx",
    "telefonos": [
      "81-2040-1122"
    ],
    "direccion": "Calz. del Valle 420",
    "ciudad": {
      "idCiudad": 1,
      "nombre": "Monterrey",
      "estado": "Nuevo León"
    },
    "fechaRegistro": ISODate("2024-02-11T00:00:00.000Z"),
    "activo": true,
    "nivel": "Frecuente"
  },
  {
    "_id": 2,
    "nombre": {
      "nombre": "Camila",
      "apellidoPaterno": "Fernández",
      "apellidoMaterno": "Duarte"
    },
    "nombreCompleto": "Camila Fernández Duarte",
    "correo": "vip@intelipro.mx",
    "telefonos": [
      "55-3050-2233"
    ],
    "direccion": "Av. Álvaro Obregón 185",
    "ciudad": {
      "idCiudad": 2,
      "nombre": "Ciudad de México",
      "estado": "CDMX"
    },
    "fechaRegistro": ISODate("2023-09-04T00:00:00.000Z"),
    "activo": true,
    "nivel": "VIP"
  },
  {
    "_id": 3,
    "nombre": {
      "nombre": "Mateo",
      "apellidoPaterno": "Guzmán",
      "apellidoMaterno": "Solís"
    },
    "nombreCompleto": "Mateo Guzmán Solís",
    "correo": "mateo.guzman@correo.mx",
    "telefonos": [
      "33-4060-3344"
    ],
    "direccion": "Av. Providencia 2450",
    "ciudad": {
      "idCiudad": 3,
      "nombre": "Guadalajara",
      "estado": "Jalisco"
    },
    "fechaRegistro": ISODate("2024-05-19T00:00:00.000Z"),
    "activo": true,
    "nivel": "Preferente"
  },
  {
    "_id": 4,
    "nombre": {
      "nombre": "Renata",
      "apellidoPaterno": "Aguilar",
      "apellidoMaterno": "Pérez"
    },
    "nombreCompleto": "Renata Aguilar Pérez",
    "correo": "renata.aguilar@correo.mx",
    "telefonos": [
      "477-507-4455"
    ],
    "direccion": "Paseo de los Insurgentes 810",
    "ciudad": {
      "idCiudad": 4,
      "nombre": "León",
      "estado": "Guanajuato"
    },
    "fechaRegistro": ISODate("2024-08-22T00:00:00.000Z"),
    "activo": true,
    "nivel": "Básico"
  },
  {
    "_id": 5,
    "nombre": {
      "nombre": "Sebastián",
      "apellidoPaterno": "Lozano",
      "apellidoMaterno": "Rojas"
    },
    "nombreCompleto": "Sebastián Lozano Rojas",
    "correo": "sebastian.lozano@correo.mx",
    "telefonos": [
      "442-608-5566"
    ],
    "direccion": "Av. Bernardo Quintana 320",
    "ciudad": {
      "idCiudad": 5,
      "nombre": "Querétaro",
      "estado": "Querétaro"
    },
    "fechaRegistro": ISODate("2024-11-03T00:00:00.000Z"),
    "activo": true,
    "nivel": "Frecuente"
  },
  {
    "_id": 900,
    "nombre": {
      "nombre": "Público",
      "apellidoPaterno": "en general",
      "apellidoMaterno": null
    },
    "nombreCompleto": "Público en general",
    "correo": null,
    "telefonos": [],
    "direccion": null,
    "ciudad": null,
    "fechaRegistro": ISODate("2022-01-01T00:00:00.000Z"),
    "activo": true,
    "esPublicoGeneral": true
  }
]);
print('✓ clientes: ' + bd.clientes.countDocuments() + ' documentos');

// usuarios: 5 documentos
bd.usuarios.insertMany([
  {
    "_id": 1,
    "correo": "cliente@intelipro.mx",
    "nombre": "Daniel Ramírez Ochoa",
    "rol": "cliente",
    "passwordHash": "$2a$10$4SJXhdTzfx07B/CgleYeueLyFQs1XgcvDq4oCbv2AJ.AzD9AOpNBS",
    "idCliente": 1,
    "idEmpleado": null,
    "idTienda": 1,
    "activo": true
  },
  {
    "_id": 2,
    "correo": "vip@intelipro.mx",
    "nombre": "Camila Fernández Duarte",
    "rol": "cliente",
    "passwordHash": "$2a$10$4SJXhdTzfx07B/CgleYeueLyFQs1XgcvDq4oCbv2AJ.AzD9AOpNBS",
    "idCliente": 2,
    "idEmpleado": null,
    "idTienda": 2,
    "activo": true
  },
  {
    "_id": 3,
    "correo": "vendedor.mty@intelipro.mx",
    "nombre": "Verónica Salazar Méndez",
    "rol": "vendedor",
    "passwordHash": "$2a$10$4SJXhdTzfx07B/CgleYeueLyFQs1XgcvDq4oCbv2AJ.AzD9AOpNBS",
    "idCliente": null,
    "idEmpleado": 1,
    "idTienda": 1,
    "activo": true
  },
  {
    "_id": 4,
    "correo": "gerente.mty@intelipro.mx",
    "nombre": "Roberto Mendoza Garza",
    "rol": "gerente",
    "passwordHash": "$2a$10$4SJXhdTzfx07B/CgleYeueLyFQs1XgcvDq4oCbv2AJ.AzD9AOpNBS",
    "idCliente": null,
    "idEmpleado": 11,
    "idTienda": 1,
    "activo": true
  },
  {
    "_id": 5,
    "correo": "admin@intelipro.mx",
    "nombre": "Elena Torres Vega",
    "rol": "admin",
    "passwordHash": "$2a$10$4SJXhdTzfx07B/CgleYeueLyFQs1XgcvDq4oCbv2AJ.AzD9AOpNBS",
    "idCliente": null,
    "idEmpleado": 12,
    "idTienda": 2,
    "activo": true
  }
]);
print('✓ usuarios: ' + bd.usuarios.countDocuments() + ' documentos');

// inventario: 180 documentos
bd.inventario.insertMany([
  {
    "_id": "1-1",
    "idTienda": 1,
    "idProducto": 1,
    "existencia": 28,
    "existenciaInicial": 32,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-2",
    "idTienda": 1,
    "idProducto": 2,
    "existencia": 16,
    "existenciaInicial": 21,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-3",
    "idTienda": 1,
    "idProducto": 3,
    "existencia": 29,
    "existenciaInicial": 35,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-4",
    "idTienda": 1,
    "idProducto": 4,
    "existencia": 17,
    "existenciaInicial": 19,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-5",
    "idTienda": 1,
    "idProducto": 5,
    "existencia": 30,
    "existenciaInicial": 33,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-6",
    "idTienda": 1,
    "idProducto": 6,
    "existencia": 18,
    "existenciaInicial": 22,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-7",
    "idTienda": 1,
    "idProducto": 7,
    "existencia": 31,
    "existenciaInicial": 36,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-8",
    "idTienda": 1,
    "idProducto": 8,
    "existencia": 4,
    "existenciaInicial": 10,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-9",
    "idTienda": 1,
    "idProducto": 9,
    "existencia": 32,
    "existenciaInicial": 34,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-10",
    "idTienda": 1,
    "idProducto": 10,
    "existencia": 20,
    "existenciaInicial": 23,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-11",
    "idTienda": 1,
    "idProducto": 11,
    "existencia": 8,
    "existenciaInicial": 12,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-12",
    "idTienda": 1,
    "idProducto": 12,
    "existencia": 21,
    "existenciaInicial": 26,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-13",
    "idTienda": 1,
    "idProducto": 13,
    "existencia": 9,
    "existenciaInicial": 15,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-14",
    "idTienda": 1,
    "idProducto": 14,
    "existencia": 22,
    "existenciaInicial": 24,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-15",
    "idTienda": 1,
    "idProducto": 15,
    "existencia": 10,
    "existenciaInicial": 13,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-16",
    "idTienda": 1,
    "idProducto": 16,
    "existencia": 0,
    "existenciaInicial": 4,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-17",
    "idTienda": 1,
    "idProducto": 17,
    "existencia": 4,
    "existenciaInicial": 9,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "1-18",
    "idTienda": 1,
    "idProducto": 18,
    "existencia": 24,
    "existenciaInicial": 30,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-1",
    "idTienda": 2,
    "idProducto": 1,
    "existencia": 10,
    "existenciaInicial": 15,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-2",
    "idTienda": 2,
    "idProducto": 2,
    "existencia": 23,
    "existenciaInicial": 29,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-3",
    "idTienda": 2,
    "idProducto": 3,
    "existencia": 11,
    "existenciaInicial": 13,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-4",
    "idTienda": 2,
    "idProducto": 4,
    "existencia": 24,
    "existenciaInicial": 27,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-5",
    "idTienda": 2,
    "idProducto": 5,
    "existencia": 12,
    "existenciaInicial": 16,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-6",
    "idTienda": 2,
    "idProducto": 6,
    "existencia": 25,
    "existenciaInicial": 30,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-7",
    "idTienda": 2,
    "idProducto": 7,
    "existencia": 4,
    "existenciaInicial": 10,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-8",
    "idTienda": 2,
    "idProducto": 8,
    "existencia": 26,
    "existenciaInicial": 28,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-9",
    "idTienda": 2,
    "idProducto": 9,
    "existencia": 14,
    "existenciaInicial": 17,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-10",
    "idTienda": 2,
    "idProducto": 10,
    "existencia": 27,
    "existenciaInicial": 31,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-11",
    "idTienda": 2,
    "idProducto": 11,
    "existencia": 15,
    "existenciaInicial": 20,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-12",
    "idTienda": 2,
    "idProducto": 12,
    "existencia": 28,
    "existenciaInicial": 34,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-13",
    "idTienda": 2,
    "idProducto": 13,
    "existencia": 16,
    "existenciaInicial": 18,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-14",
    "idTienda": 2,
    "idProducto": 14,
    "existencia": 29,
    "existenciaInicial": 32,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-15",
    "idTienda": 2,
    "idProducto": 15,
    "existencia": 0,
    "existenciaInicial": 4,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-16",
    "idTienda": 2,
    "idProducto": 16,
    "existencia": 4,
    "existenciaInicial": 9,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-17",
    "idTienda": 2,
    "idProducto": 17,
    "existencia": 18,
    "existenciaInicial": 24,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "2-18",
    "idTienda": 2,
    "idProducto": 18,
    "existencia": 31,
    "existenciaInicial": 33,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-1",
    "idTienda": 3,
    "idProducto": 1,
    "existencia": 17,
    "existenciaInicial": 23,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-2",
    "idTienda": 3,
    "idProducto": 2,
    "existencia": 30,
    "existenciaInicial": 32,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-3",
    "idTienda": 3,
    "idProducto": 3,
    "existencia": 18,
    "existenciaInicial": 21,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-4",
    "idTienda": 3,
    "idProducto": 4,
    "existencia": 31,
    "existenciaInicial": 35,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-5",
    "idTienda": 3,
    "idProducto": 5,
    "existencia": 19,
    "existenciaInicial": 24,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-6",
    "idTienda": 3,
    "idProducto": 6,
    "existencia": 4,
    "existenciaInicial": 10,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-7",
    "idTienda": 3,
    "idProducto": 7,
    "existencia": 20,
    "existenciaInicial": 22,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-8",
    "idTienda": 3,
    "idProducto": 8,
    "existencia": 8,
    "existenciaInicial": 11,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-9",
    "idTienda": 3,
    "idProducto": 9,
    "existencia": 21,
    "existenciaInicial": 25,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-10",
    "idTienda": 3,
    "idProducto": 10,
    "existencia": 9,
    "existenciaInicial": 14,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-11",
    "idTienda": 3,
    "idProducto": 11,
    "existencia": 22,
    "existenciaInicial": 28,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-12",
    "idTienda": 3,
    "idProducto": 12,
    "existencia": 10,
    "existenciaInicial": 12,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-13",
    "idTienda": 3,
    "idProducto": 13,
    "existencia": 23,
    "existenciaInicial": 26,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-14",
    "idTienda": 3,
    "idProducto": 14,
    "existencia": 0,
    "existenciaInicial": 4,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-15",
    "idTienda": 3,
    "idProducto": 15,
    "existencia": 4,
    "existenciaInicial": 9,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-16",
    "idTienda": 3,
    "idProducto": 16,
    "existencia": 12,
    "existenciaInicial": 18,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-17",
    "idTienda": 3,
    "idProducto": 17,
    "existencia": 25,
    "existenciaInicial": 27,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "3-18",
    "idTienda": 3,
    "idProducto": 18,
    "existencia": 13,
    "existenciaInicial": 16,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-1",
    "idTienda": 4,
    "idProducto": 1,
    "existencia": 24,
    "existenciaInicial": 26,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-2",
    "idTienda": 4,
    "idProducto": 2,
    "existencia": 12,
    "existenciaInicial": 15,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-3",
    "idTienda": 4,
    "idProducto": 3,
    "existencia": 25,
    "existenciaInicial": 29,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-4",
    "idTienda": 4,
    "idProducto": 4,
    "existencia": 13,
    "existenciaInicial": 18,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-5",
    "idTienda": 4,
    "idProducto": 5,
    "existencia": 4,
    "existenciaInicial": 10,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-6",
    "idTienda": 4,
    "idProducto": 6,
    "existencia": 14,
    "existenciaInicial": 16,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-7",
    "idTienda": 4,
    "idProducto": 7,
    "existencia": 27,
    "existenciaInicial": 30,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-8",
    "idTienda": 4,
    "idProducto": 8,
    "existencia": 15,
    "existenciaInicial": 19,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-9",
    "idTienda": 4,
    "idProducto": 9,
    "existencia": 28,
    "existenciaInicial": 33,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-10",
    "idTienda": 4,
    "idProducto": 10,
    "existencia": 16,
    "existenciaInicial": 22,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-11",
    "idTienda": 4,
    "idProducto": 11,
    "existencia": 29,
    "existenciaInicial": 31,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-12",
    "idTienda": 4,
    "idProducto": 12,
    "existencia": 17,
    "existenciaInicial": 20,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-13",
    "idTienda": 4,
    "idProducto": 13,
    "existencia": 0,
    "existenciaInicial": 4,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-14",
    "idTienda": 4,
    "idProducto": 14,
    "existencia": 4,
    "existenciaInicial": 9,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-15",
    "idTienda": 4,
    "idProducto": 15,
    "existencia": 31,
    "existenciaInicial": 37,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-16",
    "idTienda": 4,
    "idProducto": 16,
    "existencia": 19,
    "existenciaInicial": 21,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-17",
    "idTienda": 4,
    "idProducto": 17,
    "existencia": 32,
    "existenciaInicial": 35,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "4-18",
    "idTienda": 4,
    "idProducto": 18,
    "existencia": 20,
    "existenciaInicial": 24,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-1",
    "idTienda": 5,
    "idProducto": 1,
    "existencia": 31,
    "existenciaInicial": 34,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-2",
    "idTienda": 5,
    "idProducto": 2,
    "existencia": 19,
    "existenciaInicial": 23,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-3",
    "idTienda": 5,
    "idProducto": 3,
    "existencia": 32,
    "existenciaInicial": 37,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-4",
    "idTienda": 5,
    "idProducto": 4,
    "existencia": 4,
    "existenciaInicial": 10,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-5",
    "idTienda": 5,
    "idProducto": 5,
    "existencia": 8,
    "existenciaInicial": 10,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-6",
    "idTienda": 5,
    "idProducto": 6,
    "existencia": 21,
    "existenciaInicial": 24,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-7",
    "idTienda": 5,
    "idProducto": 7,
    "existencia": 9,
    "existenciaInicial": 13,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-8",
    "idTienda": 5,
    "idProducto": 8,
    "existencia": 22,
    "existenciaInicial": 27,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-9",
    "idTienda": 5,
    "idProducto": 9,
    "existencia": 10,
    "existenciaInicial": 16,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-10",
    "idTienda": 5,
    "idProducto": 10,
    "existencia": 23,
    "existenciaInicial": 25,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-11",
    "idTienda": 5,
    "idProducto": 11,
    "existencia": 11,
    "existenciaInicial": 14,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-12",
    "idTienda": 5,
    "idProducto": 12,
    "existencia": 0,
    "existenciaInicial": 4,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-13",
    "idTienda": 5,
    "idProducto": 13,
    "existencia": 4,
    "existenciaInicial": 9,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-14",
    "idTienda": 5,
    "idProducto": 14,
    "existencia": 25,
    "existenciaInicial": 31,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-15",
    "idTienda": 5,
    "idProducto": 15,
    "existencia": 13,
    "existenciaInicial": 15,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-16",
    "idTienda": 5,
    "idProducto": 16,
    "existencia": 26,
    "existenciaInicial": 29,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-17",
    "idTienda": 5,
    "idProducto": 17,
    "existencia": 14,
    "existenciaInicial": 18,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "5-18",
    "idTienda": 5,
    "idProducto": 18,
    "existencia": 27,
    "existenciaInicial": 32,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-1",
    "idTienda": 6,
    "idProducto": 1,
    "existencia": 13,
    "existenciaInicial": 17,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-2",
    "idTienda": 6,
    "idProducto": 2,
    "existencia": 26,
    "existenciaInicial": 31,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-3",
    "idTienda": 6,
    "idProducto": 3,
    "existencia": 4,
    "existenciaInicial": 10,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-4",
    "idTienda": 6,
    "idProducto": 4,
    "existencia": 27,
    "existenciaInicial": 29,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-5",
    "idTienda": 6,
    "idProducto": 5,
    "existencia": 15,
    "existenciaInicial": 18,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-6",
    "idTienda": 6,
    "idProducto": 6,
    "existencia": 28,
    "existenciaInicial": 32,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-7",
    "idTienda": 6,
    "idProducto": 7,
    "existencia": 16,
    "existenciaInicial": 21,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-8",
    "idTienda": 6,
    "idProducto": 8,
    "existencia": 29,
    "existenciaInicial": 35,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-9",
    "idTienda": 6,
    "idProducto": 9,
    "existencia": 17,
    "existenciaInicial": 19,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-10",
    "idTienda": 6,
    "idProducto": 10,
    "existencia": 30,
    "existenciaInicial": 33,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-11",
    "idTienda": 6,
    "idProducto": 11,
    "existencia": 0,
    "existenciaInicial": 4,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-12",
    "idTienda": 6,
    "idProducto": 12,
    "existencia": 4,
    "existenciaInicial": 9,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-13",
    "idTienda": 6,
    "idProducto": 13,
    "existencia": 19,
    "existenciaInicial": 25,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-14",
    "idTienda": 6,
    "idProducto": 14,
    "existencia": 32,
    "existenciaInicial": 34,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-15",
    "idTienda": 6,
    "idProducto": 15,
    "existencia": 20,
    "existenciaInicial": 23,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-16",
    "idTienda": 6,
    "idProducto": 16,
    "existencia": 8,
    "existenciaInicial": 12,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-17",
    "idTienda": 6,
    "idProducto": 17,
    "existencia": 21,
    "existenciaInicial": 26,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "6-18",
    "idTienda": 6,
    "idProducto": 18,
    "existencia": 9,
    "existenciaInicial": 15,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-1",
    "idTienda": 7,
    "idProducto": 1,
    "existencia": 20,
    "existenciaInicial": 25,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-2",
    "idTienda": 7,
    "idProducto": 2,
    "existencia": 4,
    "existenciaInicial": 10,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-3",
    "idTienda": 7,
    "idProducto": 3,
    "existencia": 21,
    "existenciaInicial": 23,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-4",
    "idTienda": 7,
    "idProducto": 4,
    "existencia": 9,
    "existenciaInicial": 12,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-5",
    "idTienda": 7,
    "idProducto": 5,
    "existencia": 22,
    "existenciaInicial": 26,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-6",
    "idTienda": 7,
    "idProducto": 6,
    "existencia": 10,
    "existenciaInicial": 15,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-7",
    "idTienda": 7,
    "idProducto": 7,
    "existencia": 23,
    "existenciaInicial": 29,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-8",
    "idTienda": 7,
    "idProducto": 8,
    "existencia": 11,
    "existenciaInicial": 13,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-9",
    "idTienda": 7,
    "idProducto": 9,
    "existencia": 24,
    "existenciaInicial": 27,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-10",
    "idTienda": 7,
    "idProducto": 10,
    "existencia": 0,
    "existenciaInicial": 4,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-11",
    "idTienda": 7,
    "idProducto": 11,
    "existencia": 4,
    "existenciaInicial": 9,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-12",
    "idTienda": 7,
    "idProducto": 12,
    "existencia": 13,
    "existenciaInicial": 19,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-13",
    "idTienda": 7,
    "idProducto": 13,
    "existencia": 26,
    "existenciaInicial": 28,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-14",
    "idTienda": 7,
    "idProducto": 14,
    "existencia": 14,
    "existenciaInicial": 17,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-15",
    "idTienda": 7,
    "idProducto": 15,
    "existencia": 27,
    "existenciaInicial": 31,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-16",
    "idTienda": 7,
    "idProducto": 16,
    "existencia": 15,
    "existenciaInicial": 20,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-17",
    "idTienda": 7,
    "idProducto": 17,
    "existencia": 28,
    "existenciaInicial": 34,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "7-18",
    "idTienda": 7,
    "idProducto": 18,
    "existencia": 16,
    "existenciaInicial": 18,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-1",
    "idTienda": 8,
    "idProducto": 1,
    "existencia": 4,
    "existenciaInicial": 10,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-2",
    "idTienda": 8,
    "idProducto": 2,
    "existencia": 15,
    "existenciaInicial": 17,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-3",
    "idTienda": 8,
    "idProducto": 3,
    "existencia": 28,
    "existenciaInicial": 31,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-4",
    "idTienda": 8,
    "idProducto": 4,
    "existencia": 16,
    "existenciaInicial": 20,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-5",
    "idTienda": 8,
    "idProducto": 5,
    "existencia": 29,
    "existenciaInicial": 34,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-6",
    "idTienda": 8,
    "idProducto": 6,
    "existencia": 17,
    "existenciaInicial": 23,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-7",
    "idTienda": 8,
    "idProducto": 7,
    "existencia": 30,
    "existenciaInicial": 32,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-8",
    "idTienda": 8,
    "idProducto": 8,
    "existencia": 18,
    "existenciaInicial": 21,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-9",
    "idTienda": 8,
    "idProducto": 9,
    "existencia": 0,
    "existenciaInicial": 4,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-10",
    "idTienda": 8,
    "idProducto": 10,
    "existencia": 4,
    "existenciaInicial": 9,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-11",
    "idTienda": 8,
    "idProducto": 11,
    "existencia": 32,
    "existenciaInicial": 38,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-12",
    "idTienda": 8,
    "idProducto": 12,
    "existencia": 20,
    "existenciaInicial": 22,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-13",
    "idTienda": 8,
    "idProducto": 13,
    "existencia": 8,
    "existenciaInicial": 11,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-14",
    "idTienda": 8,
    "idProducto": 14,
    "existencia": 21,
    "existenciaInicial": 25,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-15",
    "idTienda": 8,
    "idProducto": 15,
    "existencia": 9,
    "existenciaInicial": 14,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-16",
    "idTienda": 8,
    "idProducto": 16,
    "existencia": 22,
    "existenciaInicial": 28,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-17",
    "idTienda": 8,
    "idProducto": 17,
    "existencia": 10,
    "existenciaInicial": 12,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "8-18",
    "idTienda": 8,
    "idProducto": 18,
    "existencia": 23,
    "existenciaInicial": 26,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-1",
    "idTienda": 9,
    "idProducto": 1,
    "existencia": 9,
    "existenciaInicial": 11,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-2",
    "idTienda": 9,
    "idProducto": 2,
    "existencia": 22,
    "existenciaInicial": 25,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-3",
    "idTienda": 9,
    "idProducto": 3,
    "existencia": 10,
    "existenciaInicial": 14,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-4",
    "idTienda": 9,
    "idProducto": 4,
    "existencia": 23,
    "existenciaInicial": 28,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-5",
    "idTienda": 9,
    "idProducto": 5,
    "existencia": 11,
    "existenciaInicial": 17,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-6",
    "idTienda": 9,
    "idProducto": 6,
    "existencia": 24,
    "existenciaInicial": 26,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-7",
    "idTienda": 9,
    "idProducto": 7,
    "existencia": 12,
    "existenciaInicial": 15,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-8",
    "idTienda": 9,
    "idProducto": 8,
    "existencia": 0,
    "existenciaInicial": 4,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-9",
    "idTienda": 9,
    "idProducto": 9,
    "existencia": 4,
    "existenciaInicial": 9,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-10",
    "idTienda": 9,
    "idProducto": 10,
    "existencia": 26,
    "existenciaInicial": 32,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-11",
    "idTienda": 9,
    "idProducto": 11,
    "existencia": 14,
    "existenciaInicial": 16,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-12",
    "idTienda": 9,
    "idProducto": 12,
    "existencia": 27,
    "existenciaInicial": 30,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-13",
    "idTienda": 9,
    "idProducto": 13,
    "existencia": 15,
    "existenciaInicial": 19,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-14",
    "idTienda": 9,
    "idProducto": 14,
    "existencia": 28,
    "existenciaInicial": 33,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-15",
    "idTienda": 9,
    "idProducto": 15,
    "existencia": 16,
    "existenciaInicial": 22,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-16",
    "idTienda": 9,
    "idProducto": 16,
    "existencia": 29,
    "existenciaInicial": 31,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-17",
    "idTienda": 9,
    "idProducto": 17,
    "existencia": 17,
    "existenciaInicial": 20,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "9-18",
    "idTienda": 9,
    "idProducto": 18,
    "existencia": 4,
    "existenciaInicial": 8,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-1",
    "idTienda": 10,
    "idProducto": 1,
    "existencia": 16,
    "existenciaInicial": 19,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-2",
    "idTienda": 10,
    "idProducto": 2,
    "existencia": 29,
    "existenciaInicial": 33,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-3",
    "idTienda": 10,
    "idProducto": 3,
    "existencia": 17,
    "existenciaInicial": 22,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-4",
    "idTienda": 10,
    "idProducto": 4,
    "existencia": 30,
    "existenciaInicial": 36,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-5",
    "idTienda": 10,
    "idProducto": 5,
    "existencia": 18,
    "existenciaInicial": 20,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-6",
    "idTienda": 10,
    "idProducto": 6,
    "existencia": 31,
    "existenciaInicial": 34,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-7",
    "idTienda": 10,
    "idProducto": 7,
    "existencia": 0,
    "existenciaInicial": 4,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-8",
    "idTienda": 10,
    "idProducto": 8,
    "existencia": 4,
    "existenciaInicial": 9,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-9",
    "idTienda": 10,
    "idProducto": 9,
    "existencia": 20,
    "existenciaInicial": 26,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-10",
    "idTienda": 10,
    "idProducto": 10,
    "existencia": 8,
    "existenciaInicial": 10,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-11",
    "idTienda": 10,
    "idProducto": 11,
    "existencia": 21,
    "existenciaInicial": 24,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-12",
    "idTienda": 10,
    "idProducto": 12,
    "existencia": 9,
    "existenciaInicial": 13,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-13",
    "idTienda": 10,
    "idProducto": 13,
    "existencia": 22,
    "existenciaInicial": 27,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-14",
    "idTienda": 10,
    "idProducto": 14,
    "existencia": 10,
    "existenciaInicial": 16,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-15",
    "idTienda": 10,
    "idProducto": 15,
    "existencia": 23,
    "existenciaInicial": 25,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-16",
    "idTienda": 10,
    "idProducto": 16,
    "existencia": 11,
    "existenciaInicial": 14,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-17",
    "idTienda": 10,
    "idProducto": 17,
    "existencia": 4,
    "existenciaInicial": 8,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  },
  {
    "_id": "10-18",
    "idTienda": 10,
    "idProducto": 18,
    "existencia": 12,
    "existenciaInicial": 17,
    "stockMinimo": 6,
    "fechaActualiza": ISODate("2026-11-28T10:00:00.000Z")
  }
]);
print('✓ inventario: ' + bd.inventario.countDocuments() + ' documentos');

// ventas: 160 documentos
bd.ventas.insertMany([
  {
    "_id": 1,
    "numComprobante": "INT-2025-000001",
    "fecha": ISODate("2025-01-04T11:27:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 7,
      "nombre": "Valeria Pech Gómez"
    },
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 4,
        "precioUnitario": 3990,
        "subtotal": 15960
      },
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      }
    ],
    "subtotal": 38540,
    "impuesto": 1657.22,
    "monto": 40197.22
  },
  {
    "_id": 2,
    "numComprobante": "INT-2025-000002",
    "fecha": ISODate("2025-01-07T12:22:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "7780",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100002",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 1,
        "precioUnitario": 5490,
        "subtotal": 5490
      },
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 3,
        "precioUnitario": 3190,
        "subtotal": 9570
      }
    ],
    "subtotal": 15060,
    "impuesto": 647.58,
    "monto": 15707.58
  },
  {
    "_id": 3,
    "numComprobante": "INT-2025-000003",
    "fecha": ISODate("2025-01-08T17:29:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": {
      "idEmpleado": 10,
      "nombre": "Jorge Medina Flores"
    },
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4500",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100003",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      }
    ],
    "subtotal": 19580,
    "impuesto": 841.94,
    "monto": 20421.94
  },
  {
    "_id": 4,
    "numComprobante": "INT-2025-000004",
    "fecha": ISODate("2025-01-09T10:48:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": {
      "idEmpleado": 2,
      "nombre": "Carlos Herrera Ríos"
    },
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 1,
        "precioUnitario": 5490,
        "subtotal": 5490
      }
    ],
    "subtotal": 5490,
    "impuesto": 236.07,
    "monto": 5726.07
  },
  {
    "_id": 5,
    "numComprobante": "INT-2025-000005",
    "fecha": ISODate("2025-01-10T20:33:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 5,
      "nombre": "InteliPro Querétaro Antea"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "2144",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100005",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 1,
        "precioUnitario": 1450,
        "subtotal": 1450
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 4,
        "precioUnitario": 3990,
        "subtotal": 15960
      }
    ],
    "subtotal": 17410,
    "impuesto": 748.63,
    "monto": 18158.63
  },
  {
    "_id": 6,
    "numComprobante": "INT-2025-000006",
    "fecha": ISODate("2025-01-12T11:18:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": {
      "idEmpleado": 10,
      "nombre": "Jorge Medina Flores"
    },
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 4,
        "precioUnitario": 1450,
        "subtotal": 5800
      }
    ],
    "subtotal": 5800,
    "impuesto": 249.4,
    "monto": 6049.4
  },
  {
    "_id": 7,
    "numComprobante": "INT-2025-000007",
    "fecha": ISODate("2025-01-19T13:01:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4883",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100007",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 1,
        "precioUnitario": 2650,
        "subtotal": 2650
      },
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 1,
        "precioUnitario": 11290,
        "subtotal": 11290
      }
    ],
    "subtotal": 13940,
    "impuesto": 599.42,
    "monto": 14539.42
  },
  {
    "_id": 8,
    "numComprobante": "INT-2025-000008",
    "fecha": ISODate("2025-01-20T16:31:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4200",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100008",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 4,
        "precioUnitario": 2190,
        "subtotal": 8760
      },
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      }
    ],
    "subtotal": 28340,
    "impuesto": 1218.62,
    "monto": 29558.62
  },
  {
    "_id": 9,
    "numComprobante": "INT-2025-000009",
    "fecha": ISODate("2025-01-24T15:37:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4173",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100009",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 2,
        "precioUnitario": 6250,
        "subtotal": 12500
      },
      {
        "idProducto": 6,
        "nombre": "Barra de Sonido Dolby Atmos",
        "cantidad": 2,
        "precioUnitario": 6890,
        "subtotal": 13780
      },
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 3,
        "precioUnitario": 2190,
        "subtotal": 6570
      }
    ],
    "subtotal": 32850,
    "impuesto": 1412.55,
    "monto": 34262.55
  },
  {
    "_id": 10,
    "numComprobante": "INT-2025-000010",
    "fecha": ISODate("2025-02-01T16:13:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1777",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100010",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 2,
        "precioUnitario": 21490,
        "subtotal": 42980
      }
    ],
    "subtotal": 42980,
    "impuesto": 1848.14,
    "monto": 44828.14
  },
  {
    "_id": 11,
    "numComprobante": "INT-2025-000011",
    "fecha": ISODate("2025-02-06T17:01:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "1324",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100011",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 1,
        "precioUnitario": 14850,
        "subtotal": 14850
      },
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 1,
        "precioUnitario": 3190,
        "subtotal": 3190
      }
    ],
    "subtotal": 18040,
    "impuesto": 775.72,
    "monto": 18815.72
  },
  {
    "_id": 12,
    "numComprobante": "INT-2025-000012",
    "fecha": ISODate("2025-02-09T15:18:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "8768",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100012",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 4,
        "precioUnitario": 1120,
        "subtotal": 4480
      },
      {
        "idProducto": 6,
        "nombre": "Barra de Sonido Dolby Atmos",
        "cantidad": 2,
        "precioUnitario": 6890,
        "subtotal": 13780
      }
    ],
    "subtotal": 18260,
    "impuesto": 785.18,
    "monto": 19045.18
  },
  {
    "_id": 13,
    "numComprobante": "INT-2025-000013",
    "fecha": ISODate("2025-02-16T20:25:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": {
      "idEmpleado": 6,
      "nombre": "Andrés Castro Silva"
    },
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "2510",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100013",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 3,
        "precioUnitario": 2650,
        "subtotal": 7950
      }
    ],
    "subtotal": 7950,
    "impuesto": 341.85,
    "monto": 8291.85
  },
  {
    "_id": 14,
    "numComprobante": "INT-2025-000014",
    "fecha": ISODate("2025-02-18T11:58:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "3990",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100014",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 4,
        "precioUnitario": 2650,
        "subtotal": 10600
      }
    ],
    "subtotal": 10600,
    "impuesto": 455.8,
    "monto": 11055.8
  },
  {
    "_id": 15,
    "numComprobante": "INT-2025-000015",
    "fecha": ISODate("2025-02-23T15:03:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "9346",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100015",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 1,
        "precioUnitario": 9790,
        "subtotal": 9790
      }
    ],
    "subtotal": 9790,
    "impuesto": 420.97,
    "monto": 10210.97
  },
  {
    "_id": 16,
    "numComprobante": "INT-2025-000016",
    "fecha": ISODate("2025-02-23T16:24:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "6501",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100016",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 4,
        "precioUnitario": 6250,
        "subtotal": 25000
      }
    ],
    "subtotal": 25000,
    "impuesto": 1075,
    "monto": 26075
  },
  {
    "_id": 17,
    "numComprobante": "INT-2025-000017",
    "fecha": ISODate("2025-02-25T10:17:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "9266",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100017",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 3,
        "precioUnitario": 2190,
        "subtotal": 6570
      }
    ],
    "subtotal": 6570,
    "impuesto": 282.51,
    "monto": 6852.51
  },
  {
    "_id": 18,
    "numComprobante": "INT-2025-000018",
    "fecha": ISODate("2025-02-25T20:44:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "9531",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100018",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 1,
        "precioUnitario": 5490,
        "subtotal": 5490
      }
    ],
    "subtotal": 5490,
    "impuesto": 236.07,
    "monto": 5726.07
  },
  {
    "_id": 19,
    "numComprobante": "INT-2025-000019",
    "fecha": ISODate("2025-03-13T15:29:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 9,
      "nombre": "Lucía Reyes Morales"
    },
    "tienda": {
      "idTienda": 9,
      "nombre": "InteliPro Cancún Marina"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 3,
        "precioUnitario": 2190,
        "subtotal": 6570
      }
    ],
    "subtotal": 6570,
    "impuesto": 282.51,
    "monto": 6852.51
  },
  {
    "_id": 20,
    "numComprobante": "INT-2025-000020",
    "fecha": ISODate("2025-03-13T19:06:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3157",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100020",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 1,
        "precioUnitario": 3990,
        "subtotal": 3990
      }
    ],
    "subtotal": 3990,
    "impuesto": 171.57,
    "monto": 4161.57
  },
  {
    "_id": 21,
    "numComprobante": "INT-2025-000021",
    "fecha": ISODate("2025-03-19T13:42:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 5,
      "nombre": "Mariana Ortega Paredes"
    },
    "tienda": {
      "idTienda": 5,
      "nombre": "InteliPro Querétaro Antea"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 3,
        "precioUnitario": 2650,
        "subtotal": 7950
      }
    ],
    "subtotal": 7950,
    "impuesto": 341.85,
    "monto": 8291.85
  },
  {
    "_id": 22,
    "numComprobante": "INT-2025-000022",
    "fecha": ISODate("2025-03-22T17:11:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 8,
      "nombre": "Ricardo Ibarra Soto"
    },
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 1,
        "precioUnitario": 6250,
        "subtotal": 6250
      }
    ],
    "subtotal": 6250,
    "impuesto": 268.75,
    "monto": 6518.75
  },
  {
    "_id": 23,
    "numComprobante": "INT-2025-000023",
    "fecha": ISODate("2025-03-26T16:23:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 2,
      "nombre": "Carlos Herrera Ríos"
    },
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 1,
        "precioUnitario": 21490,
        "subtotal": 21490
      },
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 3,
        "precioUnitario": 1450,
        "subtotal": 4350
      }
    ],
    "subtotal": 25840,
    "impuesto": 1111.12,
    "monto": 26951.12
  },
  {
    "_id": 24,
    "numComprobante": "INT-2025-000024",
    "fecha": ISODate("2025-04-09T12:00:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": {
      "idEmpleado": 2,
      "nombre": "Carlos Herrera Ríos"
    },
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3181",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100024",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 2,
        "precioUnitario": 1890,
        "subtotal": 3780
      }
    ],
    "subtotal": 3780,
    "impuesto": 162.54,
    "monto": 3942.54
  },
  {
    "_id": 25,
    "numComprobante": "INT-2025-000025",
    "fecha": ISODate("2025-04-10T13:07:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "5938",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100025",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 1,
        "precioUnitario": 2890,
        "subtotal": 2890
      }
    ],
    "subtotal": 2890,
    "impuesto": 124.27,
    "monto": 3014.27
  },
  {
    "_id": 26,
    "numComprobante": "INT-2025-000026",
    "fecha": ISODate("2025-04-15T15:30:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "9942",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100026",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 2,
        "precioUnitario": 1120,
        "subtotal": 2240
      }
    ],
    "subtotal": 2240,
    "impuesto": 96.32,
    "monto": 2336.32
  },
  {
    "_id": 27,
    "numComprobante": "INT-2025-000027",
    "fecha": ISODate("2025-04-17T13:39:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 4,
      "nombre": "Diego Vázquez Luna"
    },
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "7252",
      "titular": "Público en general",
      "autorizacion": "AUTH-100027",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 3,
        "precioUnitario": 6250,
        "subtotal": 18750
      },
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 4,
        "precioUnitario": 1890,
        "subtotal": 7560
      }
    ],
    "subtotal": 26310,
    "impuesto": 1131.33,
    "monto": 27441.33
  },
  {
    "_id": 28,
    "numComprobante": "INT-2025-000028",
    "fecha": ISODate("2025-04-17T19:46:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3698",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100028",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 2,
        "precioUnitario": 2650,
        "subtotal": 5300
      }
    ],
    "subtotal": 5300,
    "impuesto": 227.9,
    "monto": 5527.9
  },
  {
    "_id": 29,
    "numComprobante": "INT-2025-000029",
    "fecha": ISODate("2025-04-28T13:25:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "8094",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100029",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 1,
        "precioUnitario": 2650,
        "subtotal": 2650
      },
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 3,
        "precioUnitario": 2390,
        "subtotal": 7170
      }
    ],
    "subtotal": 9820,
    "impuesto": 422.26,
    "monto": 10242.26
  },
  {
    "_id": 30,
    "numComprobante": "INT-2025-000030",
    "fecha": ISODate("2025-05-03T18:13:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1259",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100030",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 1,
        "precioUnitario": 14850,
        "subtotal": 14850
      },
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 3,
        "precioUnitario": 4290,
        "subtotal": 12870
      }
    ],
    "subtotal": 27720,
    "impuesto": 1191.96,
    "monto": 28911.96
  },
  {
    "_id": 31,
    "numComprobante": "INT-2025-000031",
    "fecha": ISODate("2025-05-05T11:05:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "8746",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100031",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 1,
        "precioUnitario": 3990,
        "subtotal": 3990
      },
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 1,
        "precioUnitario": 14850,
        "subtotal": 14850
      }
    ],
    "subtotal": 38420,
    "impuesto": 1652.06,
    "monto": 40072.06
  },
  {
    "_id": 32,
    "numComprobante": "INT-2025-000032",
    "fecha": ISODate("2025-05-06T12:21:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 5,
      "nombre": "InteliPro Querétaro Antea"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "6517",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100032",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 1,
        "precioUnitario": 11290,
        "subtotal": 11290
      }
    ],
    "subtotal": 11290,
    "impuesto": 485.47,
    "monto": 11775.47
  },
  {
    "_id": 33,
    "numComprobante": "INT-2025-000033",
    "fecha": ISODate("2025-05-11T11:15:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 1,
      "nombre": "Verónica Salazar Méndez"
    },
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "2295",
      "titular": "Público en general",
      "autorizacion": "AUTH-100033",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 1,
        "precioUnitario": 5490,
        "subtotal": 5490
      }
    ],
    "subtotal": 5490,
    "impuesto": 236.07,
    "monto": 5726.07
  },
  {
    "_id": 34,
    "numComprobante": "INT-2025-000034",
    "fecha": ISODate("2025-05-17T19:10:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 8,
      "nombre": "Ricardo Ibarra Soto"
    },
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      }
    ],
    "subtotal": 22580,
    "impuesto": 970.94,
    "monto": 23550.94
  },
  {
    "_id": 35,
    "numComprobante": "INT-2025-000035",
    "fecha": ISODate("2025-05-19T18:04:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": {
      "idEmpleado": 8,
      "nombre": "Ricardo Ibarra Soto"
    },
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "6590",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100035",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 2,
        "precioUnitario": 5490,
        "subtotal": 10980
      }
    ],
    "subtotal": 10980,
    "impuesto": 472.14,
    "monto": 11452.14
  },
  {
    "_id": 36,
    "numComprobante": "INT-2025-000036",
    "fecha": ISODate("2025-05-20T19:45:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 2,
      "nombre": "Carlos Herrera Ríos"
    },
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 4,
        "precioUnitario": 3990,
        "subtotal": 15960
      },
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 2,
        "precioUnitario": 2390,
        "subtotal": 4780
      }
    ],
    "subtotal": 20740,
    "impuesto": 891.82,
    "monto": 21631.82
  },
  {
    "_id": 37,
    "numComprobante": "INT-2025-000037",
    "fecha": ISODate("2025-05-21T15:14:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4922",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100037",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 4,
        "precioUnitario": 1450,
        "subtotal": 5800
      }
    ],
    "subtotal": 5800,
    "impuesto": 249.4,
    "monto": 6049.4
  },
  {
    "_id": 38,
    "numComprobante": "INT-2025-000038",
    "fecha": ISODate("2025-06-02T11:38:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": {
      "idEmpleado": 10,
      "nombre": "Jorge Medina Flores"
    },
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "1994",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100038",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 1,
        "precioUnitario": 14850,
        "subtotal": 14850
      },
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 3,
        "precioUnitario": 1450,
        "subtotal": 4350
      }
    ],
    "subtotal": 19200,
    "impuesto": 825.6,
    "monto": 20025.6
  },
  {
    "_id": 39,
    "numComprobante": "INT-2025-000039",
    "fecha": ISODate("2025-06-07T13:26:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": {
      "idEmpleado": 3,
      "nombre": "Sofía Navarro Cruz"
    },
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "2451",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100039",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 2,
        "precioUnitario": 2650,
        "subtotal": 5300
      },
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 1,
        "precioUnitario": 4290,
        "subtotal": 4290
      }
    ],
    "subtotal": 9590,
    "impuesto": 412.37,
    "monto": 10002.37
  },
  {
    "_id": 40,
    "numComprobante": "INT-2025-000040",
    "fecha": ISODate("2025-06-07T18:02:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 9,
      "nombre": "InteliPro Cancún Marina"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "4353",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100040",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 3,
        "precioUnitario": 3990,
        "subtotal": 11970
      }
    ],
    "subtotal": 34550,
    "impuesto": 1485.65,
    "monto": 36035.65
  },
  {
    "_id": 41,
    "numComprobante": "INT-2025-000041",
    "fecha": ISODate("2025-06-12T16:35:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3190",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100041",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 3,
        "precioUnitario": 2650,
        "subtotal": 7950
      },
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      }
    ],
    "subtotal": 30530,
    "impuesto": 1312.79,
    "monto": 31842.79
  },
  {
    "_id": 42,
    "numComprobante": "INT-2025-000042",
    "fecha": ISODate("2025-06-16T15:33:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "1053",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100042",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 1,
        "precioUnitario": 14850,
        "subtotal": 14850
      }
    ],
    "subtotal": 14850,
    "impuesto": 638.55,
    "monto": 15488.55
  },
  {
    "_id": 43,
    "numComprobante": "INT-2025-000043",
    "fecha": ISODate("2025-06-21T18:19:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "8141",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100043",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 4,
        "precioUnitario": 1450,
        "subtotal": 5800
      },
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 2,
        "precioUnitario": 21490,
        "subtotal": 42980
      }
    ],
    "subtotal": 48780,
    "impuesto": 2097.54,
    "monto": 50877.54
  },
  {
    "_id": 44,
    "numComprobante": "INT-2025-000044",
    "fecha": ISODate("2025-06-21T20:35:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "4152",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100044",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 1,
        "precioUnitario": 14850,
        "subtotal": 14850
      },
      {
        "idProducto": 17,
        "nombre": "Mouse Ergonómico Precision 8K",
        "cantidad": 4,
        "precioUnitario": 1790,
        "subtotal": 7160
      }
    ],
    "subtotal": 22010,
    "impuesto": 946.43,
    "monto": 22956.43
  },
  {
    "_id": 45,
    "numComprobante": "INT-2025-000045",
    "fecha": ISODate("2025-07-01T19:38:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "2227",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100045",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 1,
        "precioUnitario": 21490,
        "subtotal": 21490
      }
    ],
    "subtotal": 21490,
    "impuesto": 924.07,
    "monto": 22414.07
  },
  {
    "_id": 46,
    "numComprobante": "INT-2025-000046",
    "fecha": ISODate("2025-07-08T16:20:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "8716",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100046",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 3,
        "precioUnitario": 3990,
        "subtotal": 11970
      }
    ],
    "subtotal": 11970,
    "impuesto": 514.71,
    "monto": 12484.71
  },
  {
    "_id": 47,
    "numComprobante": "INT-2025-000047",
    "fecha": ISODate("2025-07-09T16:29:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "2098",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100047",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 1,
        "precioUnitario": 11290,
        "subtotal": 11290
      }
    ],
    "subtotal": 11290,
    "impuesto": 485.47,
    "monto": 11775.47
  },
  {
    "_id": 48,
    "numComprobante": "INT-2025-000048",
    "fecha": ISODate("2025-07-10T16:45:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "6684",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100048",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 1,
        "precioUnitario": 11290,
        "subtotal": 11290
      },
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 2,
        "precioUnitario": 1890,
        "subtotal": 3780
      }
    ],
    "subtotal": 15070,
    "impuesto": 648.01,
    "monto": 15718.01
  },
  {
    "_id": 49,
    "numComprobante": "INT-2025-000049",
    "fecha": ISODate("2025-07-12T18:26:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "6909",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100049",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      }
    ],
    "subtotal": 19580,
    "impuesto": 841.94,
    "monto": 20421.94
  },
  {
    "_id": 50,
    "numComprobante": "INT-2025-000050",
    "fecha": ISODate("2025-07-15T16:54:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "8389",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100050",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 1,
        "precioUnitario": 11290,
        "subtotal": 11290
      }
    ],
    "subtotal": 11290,
    "impuesto": 485.47,
    "monto": 11775.47
  },
  {
    "_id": 51,
    "numComprobante": "INT-2025-000051",
    "fecha": ISODate("2025-07-19T11:54:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "5795",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100051",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 2,
        "precioUnitario": 14850,
        "subtotal": 29700
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 2,
        "precioUnitario": 3990,
        "subtotal": 7980
      }
    ],
    "subtotal": 37680,
    "impuesto": 1620.24,
    "monto": 39300.24
  },
  {
    "_id": 52,
    "numComprobante": "INT-2025-000052",
    "fecha": ISODate("2025-07-21T17:35:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "3570",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100052",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 1,
        "precioUnitario": 1450,
        "subtotal": 1450
      }
    ],
    "subtotal": 1450,
    "impuesto": 62.35,
    "monto": 1512.35
  },
  {
    "_id": 53,
    "numComprobante": "INT-2025-000053",
    "fecha": ISODate("2025-07-22T17:40:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "2386",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100053",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 17,
        "nombre": "Mouse Ergonómico Precision 8K",
        "cantidad": 3,
        "precioUnitario": 1790,
        "subtotal": 5370
      }
    ],
    "subtotal": 5370,
    "impuesto": 230.91,
    "monto": 5600.91
  },
  {
    "_id": 54,
    "numComprobante": "INT-2025-000054",
    "fecha": ISODate("2025-07-24T11:56:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 5,
      "nombre": "InteliPro Querétaro Antea"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "8457",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100054",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 3,
        "precioUnitario": 5490,
        "subtotal": 16470
      }
    ],
    "subtotal": 16470,
    "impuesto": 708.21,
    "monto": 17178.21
  },
  {
    "_id": 55,
    "numComprobante": "INT-2025-000055",
    "fecha": ISODate("2025-07-28T15:45:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1127",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100055",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 1,
        "precioUnitario": 3190,
        "subtotal": 3190
      }
    ],
    "subtotal": 3190,
    "impuesto": 137.17,
    "monto": 3327.17
  },
  {
    "_id": 56,
    "numComprobante": "INT-2025-000056",
    "fecha": ISODate("2025-08-13T20:56:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "7479",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100056",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 6,
        "nombre": "Barra de Sonido Dolby Atmos",
        "cantidad": 2,
        "precioUnitario": 6890,
        "subtotal": 13780
      },
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 1,
        "precioUnitario": 2190,
        "subtotal": 2190
      }
    ],
    "subtotal": 15970,
    "impuesto": 686.71,
    "monto": 16656.71
  },
  {
    "_id": 57,
    "numComprobante": "INT-2025-000057",
    "fecha": ISODate("2025-08-19T13:49:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 6,
      "nombre": "Andrés Castro Silva"
    },
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 2,
        "precioUnitario": 6250,
        "subtotal": 12500
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 2,
        "precioUnitario": 3990,
        "subtotal": 7980
      }
    ],
    "subtotal": 20480,
    "impuesto": 880.64,
    "monto": 21360.64
  },
  {
    "_id": 58,
    "numComprobante": "INT-2025-000058",
    "fecha": ISODate("2025-08-22T20:28:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "9091",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100058",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 3,
        "precioUnitario": 1450,
        "subtotal": 4350
      },
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 3,
        "precioUnitario": 2390,
        "subtotal": 7170
      }
    ],
    "subtotal": 11520,
    "impuesto": 495.36,
    "monto": 12015.36
  },
  {
    "_id": 59,
    "numComprobante": "INT-2025-000059",
    "fecha": ISODate("2025-08-25T15:29:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3688",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100059",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 3,
        "precioUnitario": 1890,
        "subtotal": 5670
      }
    ],
    "subtotal": 5670,
    "impuesto": 243.81,
    "monto": 5913.81
  },
  {
    "_id": 60,
    "numComprobante": "INT-2025-000060",
    "fecha": ISODate("2025-09-12T18:06:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "9120",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100060",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 2,
        "precioUnitario": 4290,
        "subtotal": 8580
      }
    ],
    "subtotal": 8580,
    "impuesto": 368.94,
    "monto": 8948.94
  },
  {
    "_id": 61,
    "numComprobante": "INT-2025-000061",
    "fecha": ISODate("2025-09-13T11:32:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "7895",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100061",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 6,
        "nombre": "Barra de Sonido Dolby Atmos",
        "cantidad": 3,
        "precioUnitario": 6890,
        "subtotal": 20670
      }
    ],
    "subtotal": 20670,
    "impuesto": 888.81,
    "monto": 21558.81
  },
  {
    "_id": 62,
    "numComprobante": "INT-2025-000062",
    "fecha": ISODate("2025-09-14T16:25:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "9931",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100062",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 4,
        "precioUnitario": 4290,
        "subtotal": 17160
      },
      {
        "idProducto": 6,
        "nombre": "Barra de Sonido Dolby Atmos",
        "cantidad": 3,
        "precioUnitario": 6890,
        "subtotal": 20670
      }
    ],
    "subtotal": 37830,
    "impuesto": 1626.69,
    "monto": 39456.69
  },
  {
    "_id": 63,
    "numComprobante": "INT-2025-000063",
    "fecha": ISODate("2025-09-19T11:54:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "5308",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100063",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      }
    ],
    "subtotal": 19580,
    "impuesto": 841.94,
    "monto": 20421.94
  },
  {
    "_id": 64,
    "numComprobante": "INT-2025-000064",
    "fecha": ISODate("2025-09-26T10:51:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 2,
      "nombre": "Carlos Herrera Ríos"
    },
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "2645",
      "titular": "Público en general",
      "autorizacion": "AUTH-100064",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 4,
        "precioUnitario": 2890,
        "subtotal": 11560
      }
    ],
    "subtotal": 11560,
    "impuesto": 497.08,
    "monto": 12057.08
  },
  {
    "_id": 65,
    "numComprobante": "INT-2025-000065",
    "fecha": ISODate("2025-10-01T10:53:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 9,
      "nombre": "InteliPro Cancún Marina"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "9450",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100065",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 1,
        "precioUnitario": 11290,
        "subtotal": 11290
      },
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 4,
        "precioUnitario": 6250,
        "subtotal": 25000
      }
    ],
    "subtotal": 36290,
    "impuesto": 1560.47,
    "monto": 37850.47
  },
  {
    "_id": 66,
    "numComprobante": "INT-2025-000066",
    "fecha": ISODate("2025-10-02T17:28:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1354",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100066",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      }
    ],
    "subtotal": 22580,
    "impuesto": 970.94,
    "monto": 23550.94
  },
  {
    "_id": 67,
    "numComprobante": "INT-2025-000067",
    "fecha": ISODate("2025-10-08T10:34:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1003",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100067",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      },
      {
        "idProducto": 17,
        "nombre": "Mouse Ergonómico Precision 8K",
        "cantidad": 1,
        "precioUnitario": 1790,
        "subtotal": 1790
      }
    ],
    "subtotal": 24370,
    "impuesto": 1047.91,
    "monto": 25417.91
  },
  {
    "_id": 68,
    "numComprobante": "INT-2025-000068",
    "fecha": ISODate("2025-10-09T16:49:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4974",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100068",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 2,
        "precioUnitario": 2890,
        "subtotal": 5780
      }
    ],
    "subtotal": 5780,
    "impuesto": 248.54,
    "monto": 6028.54
  },
  {
    "_id": 69,
    "numComprobante": "INT-2025-000069",
    "fecha": ISODate("2025-10-14T20:44:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "5278",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100069",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 6,
        "nombre": "Barra de Sonido Dolby Atmos",
        "cantidad": 2,
        "precioUnitario": 6890,
        "subtotal": 13780
      },
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 4,
        "precioUnitario": 1450,
        "subtotal": 5800
      },
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 3,
        "precioUnitario": 2890,
        "subtotal": 8670
      }
    ],
    "subtotal": 28250,
    "impuesto": 1214.75,
    "monto": 29464.75
  },
  {
    "_id": 70,
    "numComprobante": "INT-2025-000070",
    "fecha": ISODate("2025-10-26T14:38:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 1,
      "nombre": "Verónica Salazar Méndez"
    },
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 3,
        "precioUnitario": 3990,
        "subtotal": 11970
      }
    ],
    "subtotal": 11970,
    "impuesto": 514.71,
    "monto": 12484.71
  },
  {
    "_id": 71,
    "numComprobante": "INT-2025-000071",
    "fecha": ISODate("2025-11-02T20:47:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 1,
      "nombre": "Verónica Salazar Méndez"
    },
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 3,
        "precioUnitario": 4290,
        "subtotal": 12870
      }
    ],
    "subtotal": 12870,
    "impuesto": 553.41,
    "monto": 13423.41
  },
  {
    "_id": 72,
    "numComprobante": "INT-2025-000072",
    "fecha": ISODate("2025-11-22T10:27:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3829",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100072",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 1,
        "precioUnitario": 2650,
        "subtotal": 2650
      }
    ],
    "subtotal": 2650,
    "impuesto": 113.95,
    "monto": 2763.95
  },
  {
    "_id": 73,
    "numComprobante": "INT-2025-000073",
    "fecha": ISODate("2025-12-03T17:43:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": {
      "idEmpleado": 8,
      "nombre": "Ricardo Ibarra Soto"
    },
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 3,
        "precioUnitario": 2890,
        "subtotal": 8670
      }
    ],
    "subtotal": 8670,
    "impuesto": 372.81,
    "monto": 9042.81
  },
  {
    "_id": 74,
    "numComprobante": "INT-2025-000074",
    "fecha": ISODate("2025-12-04T15:29:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": {
      "idEmpleado": 3,
      "nombre": "Sofía Navarro Cruz"
    },
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 4,
        "precioUnitario": 1890,
        "subtotal": 7560
      }
    ],
    "subtotal": 7560,
    "impuesto": 325.08,
    "monto": 7885.08
  },
  {
    "_id": 75,
    "numComprobante": "INT-2025-000075",
    "fecha": ISODate("2025-12-11T12:16:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 1,
      "nombre": "Verónica Salazar Méndez"
    },
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "7691",
      "titular": "Público en general",
      "autorizacion": "AUTH-100075",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 3,
        "precioUnitario": 3190,
        "subtotal": 9570
      }
    ],
    "subtotal": 9570,
    "impuesto": 411.51,
    "monto": 9981.51
  },
  {
    "_id": 76,
    "numComprobante": "INT-2025-000076",
    "fecha": ISODate("2025-12-19T17:05:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "7516",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100076",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 2,
        "precioUnitario": 21490,
        "subtotal": 42980
      }
    ],
    "subtotal": 42980,
    "impuesto": 1848.14,
    "monto": 44828.14
  },
  {
    "_id": 77,
    "numComprobante": "INT-2025-000077",
    "fecha": ISODate("2025-12-21T15:11:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1336",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100077",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 1,
        "precioUnitario": 3190,
        "subtotal": 3190
      }
    ],
    "subtotal": 3190,
    "impuesto": 137.17,
    "monto": 3327.17
  },
  {
    "_id": 78,
    "numComprobante": "INT-2026-000078",
    "fecha": ISODate("2026-01-01T12:06:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "2207",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100078",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 1,
        "precioUnitario": 14850,
        "subtotal": 14850
      }
    ],
    "subtotal": 14850,
    "impuesto": 638.55,
    "monto": 15488.55
  },
  {
    "_id": 79,
    "numComprobante": "INT-2026-000079",
    "fecha": ISODate("2026-01-02T13:28:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": {
      "idEmpleado": 8,
      "nombre": "Ricardo Ibarra Soto"
    },
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 6,
        "nombre": "Barra de Sonido Dolby Atmos",
        "cantidad": 4,
        "precioUnitario": 6890,
        "subtotal": 27560
      }
    ],
    "subtotal": 27560,
    "impuesto": 1185.08,
    "monto": 28745.08
  },
  {
    "_id": 80,
    "numComprobante": "INT-2026-000080",
    "fecha": ISODate("2026-01-10T14:25:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "2141",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100080",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 4,
        "precioUnitario": 3190,
        "subtotal": 12760
      },
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 4,
        "precioUnitario": 2890,
        "subtotal": 11560
      }
    ],
    "subtotal": 24320,
    "impuesto": 1045.76,
    "monto": 25365.76
  },
  {
    "_id": 81,
    "numComprobante": "INT-2026-000081",
    "fecha": ISODate("2026-01-12T17:39:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 5,
      "nombre": "InteliPro Querétaro Antea"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "8838",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100081",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 4,
        "precioUnitario": 2890,
        "subtotal": 11560
      },
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      }
    ],
    "subtotal": 31140,
    "impuesto": 1339.02,
    "monto": 32479.02
  },
  {
    "_id": 82,
    "numComprobante": "INT-2026-000082",
    "fecha": ISODate("2026-01-15T15:19:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "2577",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100082",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 3,
        "precioUnitario": 6250,
        "subtotal": 18750
      }
    ],
    "subtotal": 18750,
    "impuesto": 806.25,
    "monto": 19556.25
  },
  {
    "_id": 83,
    "numComprobante": "INT-2026-000083",
    "fecha": ISODate("2026-01-17T11:00:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "3568",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100083",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 4,
        "precioUnitario": 2390,
        "subtotal": 9560
      },
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 4,
        "precioUnitario": 2890,
        "subtotal": 11560
      }
    ],
    "subtotal": 21120,
    "impuesto": 908.16,
    "monto": 22028.16
  },
  {
    "_id": 84,
    "numComprobante": "INT-2026-000084",
    "fecha": ISODate("2026-01-19T14:04:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "5344",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100084",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 4,
        "precioUnitario": 4290,
        "subtotal": 17160
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 2,
        "precioUnitario": 3990,
        "subtotal": 7980
      }
    ],
    "subtotal": 25140,
    "impuesto": 1081.02,
    "monto": 26221.02
  },
  {
    "_id": 85,
    "numComprobante": "INT-2026-000085",
    "fecha": ISODate("2026-01-24T19:47:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "5174",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100085",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 17,
        "nombre": "Mouse Ergonómico Precision 8K",
        "cantidad": 1,
        "precioUnitario": 1790,
        "subtotal": 1790
      },
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 2,
        "precioUnitario": 21490,
        "subtotal": 42980
      }
    ],
    "subtotal": 44770,
    "impuesto": 1925.11,
    "monto": 46695.11
  },
  {
    "_id": 86,
    "numComprobante": "INT-2026-000086",
    "fecha": ISODate("2026-01-26T19:29:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "2811",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100086",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 4,
        "precioUnitario": 1120,
        "subtotal": 4480
      }
    ],
    "subtotal": 4480,
    "impuesto": 192.64,
    "monto": 4672.64
  },
  {
    "_id": 87,
    "numComprobante": "INT-2026-000087",
    "fecha": ISODate("2026-02-01T12:22:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4315",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100087",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 2,
        "precioUnitario": 2190,
        "subtotal": 4380
      },
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      }
    ],
    "subtotal": 26960,
    "impuesto": 1159.28,
    "monto": 28119.28
  },
  {
    "_id": 88,
    "numComprobante": "INT-2026-000088",
    "fecha": ISODate("2026-02-04T12:20:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 4,
      "nombre": "Diego Vázquez Luna"
    },
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1764",
      "titular": "Público en general",
      "autorizacion": "AUTH-100088",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 3,
        "precioUnitario": 2890,
        "subtotal": 8670
      }
    ],
    "subtotal": 8670,
    "impuesto": 372.81,
    "monto": 9042.81
  },
  {
    "_id": 89,
    "numComprobante": "INT-2026-000089",
    "fecha": ISODate("2026-02-10T15:53:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "5857",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100089",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 4,
        "precioUnitario": 2190,
        "subtotal": 8760
      }
    ],
    "subtotal": 8760,
    "impuesto": 376.68,
    "monto": 9136.68
  },
  {
    "_id": 90,
    "numComprobante": "INT-2026-000090",
    "fecha": ISODate("2026-02-24T10:12:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": {
      "idEmpleado": 8,
      "nombre": "Ricardo Ibarra Soto"
    },
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "9120",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100090",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 4,
        "precioUnitario": 2190,
        "subtotal": 8760
      }
    ],
    "subtotal": 8760,
    "impuesto": 376.68,
    "monto": 9136.68
  },
  {
    "_id": 91,
    "numComprobante": "INT-2026-000091",
    "fecha": ISODate("2026-03-02T16:10:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "6318",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100091",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      },
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 3,
        "precioUnitario": 5490,
        "subtotal": 16470
      }
    ],
    "subtotal": 36050,
    "impuesto": 1550.15,
    "monto": 37600.15
  },
  {
    "_id": 92,
    "numComprobante": "INT-2026-000092",
    "fecha": ISODate("2026-03-03T16:45:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 1,
      "nombre": "Verónica Salazar Méndez"
    },
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3146",
      "titular": "Público en general",
      "autorizacion": "AUTH-100092",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 1,
        "precioUnitario": 5490,
        "subtotal": 5490
      },
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 2,
        "precioUnitario": 1120,
        "subtotal": 2240
      }
    ],
    "subtotal": 7730,
    "impuesto": 332.39,
    "monto": 8062.39
  },
  {
    "_id": 93,
    "numComprobante": "INT-2026-000093",
    "fecha": ISODate("2026-03-04T11:42:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 5,
      "nombre": "InteliPro Querétaro Antea"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "5128",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100093",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 1,
        "precioUnitario": 11290,
        "subtotal": 11290
      }
    ],
    "subtotal": 11290,
    "impuesto": 485.47,
    "monto": 11775.47
  },
  {
    "_id": 94,
    "numComprobante": "INT-2026-000094",
    "fecha": ISODate("2026-03-08T10:32:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "6385",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100094",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 2,
        "precioUnitario": 5490,
        "subtotal": 10980
      },
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 2,
        "precioUnitario": 2390,
        "subtotal": 4780
      }
    ],
    "subtotal": 15760,
    "impuesto": 677.68,
    "monto": 16437.68
  },
  {
    "_id": 95,
    "numComprobante": "INT-2026-000095",
    "fecha": ISODate("2026-03-08T15:40:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 7,
      "nombre": "Valeria Pech Gómez"
    },
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "2115",
      "titular": "Público en general",
      "autorizacion": "AUTH-100095",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 4,
        "precioUnitario": 1890,
        "subtotal": 7560
      }
    ],
    "subtotal": 7560,
    "impuesto": 325.08,
    "monto": 7885.08
  },
  {
    "_id": 96,
    "numComprobante": "INT-2026-000096",
    "fecha": ISODate("2026-03-09T11:22:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": {
      "idEmpleado": 4,
      "nombre": "Diego Vázquez Luna"
    },
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 1,
        "precioUnitario": 4290,
        "subtotal": 4290
      },
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 4,
        "precioUnitario": 1120,
        "subtotal": 4480
      },
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 4,
        "precioUnitario": 1450,
        "subtotal": 5800
      }
    ],
    "subtotal": 14570,
    "impuesto": 626.51,
    "monto": 15196.51
  },
  {
    "_id": 97,
    "numComprobante": "INT-2026-000097",
    "fecha": ISODate("2026-03-14T16:52:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "8821",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100097",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 3,
        "precioUnitario": 1120,
        "subtotal": 3360
      }
    ],
    "subtotal": 3360,
    "impuesto": 144.48,
    "monto": 3504.48
  },
  {
    "_id": 98,
    "numComprobante": "INT-2026-000098",
    "fecha": ISODate("2026-03-17T20:05:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": {
      "idEmpleado": 4,
      "nombre": "Diego Vázquez Luna"
    },
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 1,
        "precioUnitario": 21490,
        "subtotal": 21490
      }
    ],
    "subtotal": 21490,
    "impuesto": 924.07,
    "monto": 22414.07
  },
  {
    "_id": 99,
    "numComprobante": "INT-2026-000099",
    "fecha": ISODate("2026-03-26T20:34:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": {
      "idEmpleado": 5,
      "nombre": "Mariana Ortega Paredes"
    },
    "tienda": {
      "idTienda": 5,
      "nombre": "InteliPro Querétaro Antea"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 4,
        "precioUnitario": 1450,
        "subtotal": 5800
      },
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 3,
        "precioUnitario": 1120,
        "subtotal": 3360
      },
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 2,
        "precioUnitario": 5490,
        "subtotal": 10980
      }
    ],
    "subtotal": 20140,
    "impuesto": 866.02,
    "monto": 21006.02
  },
  {
    "_id": 100,
    "numComprobante": "INT-2026-000100",
    "fecha": ISODate("2026-03-27T16:26:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 8,
      "nombre": "Ricardo Ibarra Soto"
    },
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 1,
        "precioUnitario": 3990,
        "subtotal": 3990
      },
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 2,
        "precioUnitario": 2650,
        "subtotal": 5300
      }
    ],
    "subtotal": 9290,
    "impuesto": 399.47,
    "monto": 9689.47
  },
  {
    "_id": 101,
    "numComprobante": "INT-2026-000101",
    "fecha": ISODate("2026-04-06T12:11:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": {
      "idEmpleado": 1,
      "nombre": "Verónica Salazar Méndez"
    },
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "8211",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100101",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 1,
        "precioUnitario": 14850,
        "subtotal": 14850
      }
    ],
    "subtotal": 14850,
    "impuesto": 638.55,
    "monto": 15488.55
  },
  {
    "_id": 102,
    "numComprobante": "INT-2026-000102",
    "fecha": ISODate("2026-04-11T13:16:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "9062",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100102",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 2,
        "precioUnitario": 1120,
        "subtotal": 2240
      },
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 1,
        "precioUnitario": 21490,
        "subtotal": 21490
      }
    ],
    "subtotal": 23730,
    "impuesto": 1020.39,
    "monto": 24750.39
  },
  {
    "_id": 103,
    "numComprobante": "INT-2026-000103",
    "fecha": ISODate("2026-04-12T15:17:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "8626",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100103",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 4,
        "precioUnitario": 3190,
        "subtotal": 12760
      }
    ],
    "subtotal": 12760,
    "impuesto": 548.68,
    "monto": 13308.68
  },
  {
    "_id": 104,
    "numComprobante": "INT-2026-000104",
    "fecha": ISODate("2026-04-17T19:53:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "5706",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100104",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 4,
        "precioUnitario": 5490,
        "subtotal": 21960
      },
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      }
    ],
    "subtotal": 41540,
    "impuesto": 1786.22,
    "monto": 43326.22
  },
  {
    "_id": 105,
    "numComprobante": "INT-2026-000105",
    "fecha": ISODate("2026-04-21T15:52:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "5681",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100105",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 2,
        "precioUnitario": 21490,
        "subtotal": 42980
      },
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 4,
        "precioUnitario": 6250,
        "subtotal": 25000
      },
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      }
    ],
    "subtotal": 90560,
    "impuesto": 3894.08,
    "monto": 94454.08
  },
  {
    "_id": 106,
    "numComprobante": "INT-2026-000106",
    "fecha": ISODate("2026-04-23T17:25:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "2244",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100106",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 4,
        "precioUnitario": 2190,
        "subtotal": 8760
      },
      {
        "idProducto": 6,
        "nombre": "Barra de Sonido Dolby Atmos",
        "cantidad": 4,
        "precioUnitario": 6890,
        "subtotal": 27560
      }
    ],
    "subtotal": 36320,
    "impuesto": 1561.76,
    "monto": 37881.76
  },
  {
    "_id": 107,
    "numComprobante": "INT-2026-000107",
    "fecha": ISODate("2026-04-28T16:04:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "9876",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100107",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 4,
        "precioUnitario": 6250,
        "subtotal": 25000
      },
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 3,
        "precioUnitario": 1450,
        "subtotal": 4350
      }
    ],
    "subtotal": 29350,
    "impuesto": 1262.05,
    "monto": 30612.05
  },
  {
    "_id": 108,
    "numComprobante": "INT-2026-000108",
    "fecha": ISODate("2026-04-28T18:37:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 10,
      "nombre": "Jorge Medina Flores"
    },
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 1,
        "precioUnitario": 2390,
        "subtotal": 2390
      },
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 2,
        "precioUnitario": 6250,
        "subtotal": 12500
      }
    ],
    "subtotal": 14890,
    "impuesto": 640.27,
    "monto": 15530.27
  },
  {
    "_id": 109,
    "numComprobante": "INT-2026-000109",
    "fecha": ISODate("2026-05-01T10:54:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 6,
      "nombre": "Andrés Castro Silva"
    },
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "6136",
      "titular": "Público en general",
      "autorizacion": "AUTH-100109",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 3,
        "precioUnitario": 2890,
        "subtotal": 8670
      }
    ],
    "subtotal": 8670,
    "impuesto": 372.81,
    "monto": 9042.81
  },
  {
    "_id": 110,
    "numComprobante": "INT-2026-000110",
    "fecha": ISODate("2026-05-05T14:53:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "1801",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100110",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 4,
        "precioUnitario": 3990,
        "subtotal": 15960
      }
    ],
    "subtotal": 15960,
    "impuesto": 686.28,
    "monto": 16646.28
  },
  {
    "_id": 111,
    "numComprobante": "INT-2026-000111",
    "fecha": ISODate("2026-05-09T20:57:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4114",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100111",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 2,
        "precioUnitario": 3990,
        "subtotal": 7980
      }
    ],
    "subtotal": 7980,
    "impuesto": 343.14,
    "monto": 8323.14
  },
  {
    "_id": 112,
    "numComprobante": "INT-2026-000112",
    "fecha": ISODate("2026-05-14T20:45:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "7672",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100112",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      }
    ],
    "subtotal": 19580,
    "impuesto": 841.94,
    "monto": 20421.94
  },
  {
    "_id": 113,
    "numComprobante": "INT-2026-000113",
    "fecha": ISODate("2026-05-19T10:10:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "9743",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100113",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 3,
        "precioUnitario": 2190,
        "subtotal": 6570
      }
    ],
    "subtotal": 6570,
    "impuesto": 282.51,
    "monto": 6852.51
  },
  {
    "_id": 114,
    "numComprobante": "INT-2026-000114",
    "fecha": ISODate("2026-05-20T20:54:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "4031",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100114",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 1,
        "precioUnitario": 21490,
        "subtotal": 21490
      },
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 4,
        "precioUnitario": 5490,
        "subtotal": 21960
      },
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 2,
        "precioUnitario": 2190,
        "subtotal": 4380
      }
    ],
    "subtotal": 47830,
    "impuesto": 2056.69,
    "monto": 49886.69
  },
  {
    "_id": 115,
    "numComprobante": "INT-2026-000115",
    "fecha": ISODate("2026-05-22T19:51:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "5101",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100115",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 3,
        "precioUnitario": 1450,
        "subtotal": 4350
      }
    ],
    "subtotal": 4350,
    "impuesto": 187.05,
    "monto": 4537.05
  },
  {
    "_id": 116,
    "numComprobante": "INT-2026-000116",
    "fecha": ISODate("2026-06-06T11:10:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "2785",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100116",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 3,
        "precioUnitario": 1120,
        "subtotal": 3360
      },
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 2,
        "precioUnitario": 14850,
        "subtotal": 29700
      }
    ],
    "subtotal": 33060,
    "impuesto": 1421.58,
    "monto": 34481.58
  },
  {
    "_id": 117,
    "numComprobante": "INT-2026-000117",
    "fecha": ISODate("2026-06-10T13:46:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 10,
      "nombre": "Jorge Medina Flores"
    },
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 17,
        "nombre": "Mouse Ergonómico Precision 8K",
        "cantidad": 1,
        "precioUnitario": 1790,
        "subtotal": 1790
      },
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 4,
        "precioUnitario": 2650,
        "subtotal": 10600
      }
    ],
    "subtotal": 12390,
    "impuesto": 532.77,
    "monto": 12922.77
  },
  {
    "_id": 118,
    "numComprobante": "INT-2026-000118",
    "fecha": ISODate("2026-06-14T18:45:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4551",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100118",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 2,
        "precioUnitario": 1120,
        "subtotal": 2240
      }
    ],
    "subtotal": 2240,
    "impuesto": 96.32,
    "monto": 2336.32
  },
  {
    "_id": 119,
    "numComprobante": "INT-2026-000119",
    "fecha": ISODate("2026-06-19T14:08:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "3083",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100119",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 1,
        "precioUnitario": 5490,
        "subtotal": 5490
      }
    ],
    "subtotal": 5490,
    "impuesto": 236.07,
    "monto": 5726.07
  },
  {
    "_id": 120,
    "numComprobante": "INT-2026-000120",
    "fecha": ISODate("2026-06-20T13:56:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "9167",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100120",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 1,
        "precioUnitario": 2390,
        "subtotal": 2390
      }
    ],
    "subtotal": 2390,
    "impuesto": 102.77,
    "monto": 2492.77
  },
  {
    "_id": 121,
    "numComprobante": "INT-2026-000121",
    "fecha": ISODate("2026-06-28T14:06:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 5,
      "nombre": "InteliPro Querétaro Antea"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "6715",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100121",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 4,
        "precioUnitario": 3190,
        "subtotal": 12760
      },
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 2,
        "precioUnitario": 5490,
        "subtotal": 10980
      }
    ],
    "subtotal": 23740,
    "impuesto": 1020.82,
    "monto": 24760.82
  },
  {
    "_id": 122,
    "numComprobante": "INT-2026-000122",
    "fecha": ISODate("2026-07-03T17:03:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "6597",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100122",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      }
    ],
    "subtotal": 19580,
    "impuesto": 841.94,
    "monto": 20421.94
  },
  {
    "_id": 123,
    "numComprobante": "INT-2026-000123",
    "fecha": ISODate("2026-07-17T19:08:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4895",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100123",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 1,
        "precioUnitario": 11290,
        "subtotal": 11290
      },
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 4,
        "precioUnitario": 3190,
        "subtotal": 12760
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 4,
        "precioUnitario": 3990,
        "subtotal": 15960
      }
    ],
    "subtotal": 40010,
    "impuesto": 1720.43,
    "monto": 41730.43
  },
  {
    "_id": 124,
    "numComprobante": "INT-2026-000124",
    "fecha": ISODate("2026-07-19T13:53:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "6673",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100124",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 1,
        "precioUnitario": 2890,
        "subtotal": 2890
      },
      {
        "idProducto": 17,
        "nombre": "Mouse Ergonómico Precision 8K",
        "cantidad": 4,
        "precioUnitario": 1790,
        "subtotal": 7160
      }
    ],
    "subtotal": 10050,
    "impuesto": 432.15,
    "monto": 10482.15
  },
  {
    "_id": 125,
    "numComprobante": "INT-2026-000125",
    "fecha": ISODate("2026-07-20T20:03:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "3064",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100125",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      }
    ],
    "subtotal": 19580,
    "impuesto": 841.94,
    "monto": 20421.94
  },
  {
    "_id": 126,
    "numComprobante": "INT-2026-000126",
    "fecha": ISODate("2026-07-21T15:48:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 2,
      "nombre": "Carlos Herrera Ríos"
    },
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 4,
        "precioUnitario": 1890,
        "subtotal": 7560
      },
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 3,
        "precioUnitario": 6250,
        "subtotal": 18750
      }
    ],
    "subtotal": 26310,
    "impuesto": 1131.33,
    "monto": 27441.33
  },
  {
    "_id": 127,
    "numComprobante": "INT-2026-000127",
    "fecha": ISODate("2026-07-24T11:26:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "2500",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100127",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 2,
        "precioUnitario": 1890,
        "subtotal": 3780
      }
    ],
    "subtotal": 3780,
    "impuesto": 162.54,
    "monto": 3942.54
  },
  {
    "_id": 128,
    "numComprobante": "INT-2026-000128",
    "fecha": ISODate("2026-07-24T11:39:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3549",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100128",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 4,
        "precioUnitario": 1890,
        "subtotal": 7560
      }
    ],
    "subtotal": 7560,
    "impuesto": 325.08,
    "monto": 7885.08
  },
  {
    "_id": 129,
    "numComprobante": "INT-2026-000129",
    "fecha": ISODate("2026-07-24T12:16:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": {
      "idEmpleado": 3,
      "nombre": "Sofía Navarro Cruz"
    },
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1639",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100129",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 1,
        "precioUnitario": 14850,
        "subtotal": 14850
      },
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 4,
        "precioUnitario": 4290,
        "subtotal": 17160
      }
    ],
    "subtotal": 32010,
    "impuesto": 1376.43,
    "monto": 33386.43
  },
  {
    "_id": 130,
    "numComprobante": "INT-2026-000130",
    "fecha": ISODate("2026-07-24T14:00:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 4,
      "nombre": "Diego Vázquez Luna"
    },
    "tienda": {
      "idTienda": 4,
      "nombre": "InteliPro León Campestre"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 4,
        "nombre": "Tablet Studio Pen 12.4\"",
        "cantidad": 2,
        "precioUnitario": 9790,
        "subtotal": 19580
      },
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 2,
        "precioUnitario": 14850,
        "subtotal": 29700
      },
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 2,
        "precioUnitario": 3190,
        "subtotal": 6380
      }
    ],
    "subtotal": 55660,
    "impuesto": 2393.38,
    "monto": 58053.38
  },
  {
    "_id": 131,
    "numComprobante": "INT-2026-000131",
    "fecha": ISODate("2026-07-24T19:30:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3206",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100131",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 4,
        "precioUnitario": 3990,
        "subtotal": 15960
      }
    ],
    "subtotal": 15960,
    "impuesto": 686.28,
    "monto": 16646.28
  },
  {
    "_id": 132,
    "numComprobante": "INT-2026-000132",
    "fecha": ISODate("2026-07-25T13:35:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 2,
      "nombre": "Carlos Herrera Ríos"
    },
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "7887",
      "titular": "Público en general",
      "autorizacion": "AUTH-100132",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 3,
        "precioUnitario": 4290,
        "subtotal": 12870
      }
    ],
    "subtotal": 12870,
    "impuesto": 553.41,
    "monto": 13423.41
  },
  {
    "_id": 133,
    "numComprobante": "INT-2026-000133",
    "fecha": ISODate("2026-08-03T17:06:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": {
      "idEmpleado": 10,
      "nombre": "Jorge Medina Flores"
    },
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1380",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100133",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 2,
        "precioUnitario": 1450,
        "subtotal": 2900
      },
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 4,
        "precioUnitario": 2890,
        "subtotal": 11560
      }
    ],
    "subtotal": 14460,
    "impuesto": 621.78,
    "monto": 15081.78
  },
  {
    "_id": 134,
    "numComprobante": "INT-2026-000134",
    "fecha": ISODate("2026-08-06T15:42:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": {
      "idEmpleado": 3,
      "nombre": "Sofía Navarro Cruz"
    },
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4295",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100134",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 18,
        "nombre": "Dock Thunderbolt 11-en-1",
        "cantidad": 1,
        "precioUnitario": 3190,
        "subtotal": 3190
      },
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      }
    ],
    "subtotal": 25770,
    "impuesto": 1108.11,
    "monto": 26878.11
  },
  {
    "_id": 135,
    "numComprobante": "INT-2026-000135",
    "fecha": ISODate("2026-08-07T16:25:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 3,
      "nombre": "Sofía Navarro Cruz"
    },
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "5754",
      "titular": "Público en general",
      "autorizacion": "AUTH-100135",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 1,
        "precioUnitario": 1890,
        "subtotal": 1890
      }
    ],
    "subtotal": 1890,
    "impuesto": 81.27,
    "monto": 1971.27
  },
  {
    "_id": 136,
    "numComprobante": "INT-2026-000136",
    "fecha": ISODate("2026-08-10T14:02:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 2,
      "nombre": "Carlos Herrera Ríos"
    },
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 2,
        "precioUnitario": 21490,
        "subtotal": 42980
      }
    ],
    "subtotal": 42980,
    "impuesto": 1848.14,
    "monto": 44828.14
  },
  {
    "_id": 137,
    "numComprobante": "INT-2026-000137",
    "fecha": ISODate("2026-08-11T17:47:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": {
      "idEmpleado": 2,
      "nombre": "Carlos Herrera Ríos"
    },
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 2,
        "precioUnitario": 3990,
        "subtotal": 7980
      },
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 3,
        "precioUnitario": 2190,
        "subtotal": 6570
      }
    ],
    "subtotal": 14550,
    "impuesto": 625.65,
    "monto": 15175.65
  },
  {
    "_id": 138,
    "numComprobante": "INT-2026-000138",
    "fecha": ISODate("2026-08-13T12:30:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "6664",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100138",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 1,
        "precioUnitario": 11290,
        "subtotal": 11290
      },
      {
        "idProducto": 10,
        "nombre": "Cámara Seguridad 2K Pan-Tilt",
        "cantidad": 2,
        "precioUnitario": 1450,
        "subtotal": 2900
      }
    ],
    "subtotal": 14190,
    "impuesto": 610.17,
    "monto": 14800.17
  },
  {
    "_id": 139,
    "numComprobante": "INT-2026-000139",
    "fecha": ISODate("2026-08-15T12:52:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 7,
      "nombre": "Valeria Pech Gómez"
    },
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "6724",
      "titular": "Público en general",
      "autorizacion": "AUTH-100139",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 13,
        "nombre": "Router Mesh Wi-Fi 7 Tri-Banda",
        "cantidad": 2,
        "precioUnitario": 5490,
        "subtotal": 10980
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 1,
        "precioUnitario": 3990,
        "subtotal": 3990
      }
    ],
    "subtotal": 14970,
    "impuesto": 643.71,
    "monto": 15613.71
  },
  {
    "_id": 140,
    "numComprobante": "INT-2026-000140",
    "fecha": ISODate("2026-08-21T19:42:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 2,
      "nombre": "Carlos Herrera Ríos"
    },
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 1,
        "precioUnitario": 1120,
        "subtotal": 1120
      }
    ],
    "subtotal": 1120,
    "impuesto": 48.16,
    "monto": 1168.16
  },
  {
    "_id": 141,
    "numComprobante": "INT-2026-000141",
    "fecha": ISODate("2026-08-24T20:56:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1177",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100141",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 4,
        "precioUnitario": 2650,
        "subtotal": 10600
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 3,
        "precioUnitario": 3990,
        "subtotal": 11970
      }
    ],
    "subtotal": 22570,
    "impuesto": 970.51,
    "monto": 23540.51
  },
  {
    "_id": 142,
    "numComprobante": "INT-2026-000142",
    "fecha": ISODate("2026-09-03T13:06:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "9198",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100142",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 4,
        "precioUnitario": 1890,
        "subtotal": 7560
      }
    ],
    "subtotal": 7560,
    "impuesto": 325.08,
    "monto": 7885.08
  },
  {
    "_id": 143,
    "numComprobante": "INT-2026-000143",
    "fecha": ISODate("2026-09-04T20:54:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "1633",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100143",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 17,
        "nombre": "Mouse Ergonómico Precision 8K",
        "cantidad": 2,
        "precioUnitario": 1790,
        "subtotal": 3580
      },
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 1,
        "precioUnitario": 1890,
        "subtotal": 1890
      }
    ],
    "subtotal": 5470,
    "impuesto": 235.21,
    "monto": 5705.21
  },
  {
    "_id": 144,
    "numComprobante": "INT-2026-000144",
    "fecha": ISODate("2026-09-12T19:04:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 6,
      "nombre": "Andrés Castro Silva"
    },
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "8027",
      "titular": "Público en general",
      "autorizacion": "AUTH-100144",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 2,
        "precioUnitario": 14850,
        "subtotal": 29700
      },
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 1,
        "precioUnitario": 2650,
        "subtotal": 2650
      }
    ],
    "subtotal": 32350,
    "impuesto": 1391.05,
    "monto": 33741.05
  },
  {
    "_id": 145,
    "numComprobante": "INT-2026-000145",
    "fecha": ISODate("2026-09-13T19:37:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 6,
      "nombre": "Andrés Castro Silva"
    },
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 1,
        "precioUnitario": 4290,
        "subtotal": 4290
      }
    ],
    "subtotal": 4290,
    "impuesto": 184.47,
    "monto": 4474.47
  },
  {
    "_id": 146,
    "numComprobante": "INT-2026-000146",
    "fecha": ISODate("2026-09-15T13:58:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 5,
      "nombre": "InteliPro Querétaro Antea"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "4340",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100146",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 4,
        "precioUnitario": 2390,
        "subtotal": 9560
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 4,
        "precioUnitario": 3990,
        "subtotal": 15960
      }
    ],
    "subtotal": 25520,
    "impuesto": 1097.36,
    "monto": 26617.36
  },
  {
    "_id": 147,
    "numComprobante": "INT-2026-000147",
    "fecha": ISODate("2026-09-17T15:25:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": {
      "idEmpleado": 6,
      "nombre": "Andrés Castro Silva"
    },
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Efectivo",
    "pago": {
      "metodo": "Efectivo",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 4,
        "precioUnitario": 2890,
        "subtotal": 11560
      }
    ],
    "subtotal": 11560,
    "impuesto": 497.08,
    "monto": 12057.08
  },
  {
    "_id": 148,
    "numComprobante": "INT-2026-000148",
    "fecha": ISODate("2026-09-19T14:21:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "4693",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100148",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 6,
        "nombre": "Barra de Sonido Dolby Atmos",
        "cantidad": 1,
        "precioUnitario": 6890,
        "subtotal": 6890
      }
    ],
    "subtotal": 6890,
    "impuesto": 296.27,
    "monto": 7186.27
  },
  {
    "_id": 149,
    "numComprobante": "INT-2026-000149",
    "fecha": ISODate("2026-10-04T17:57:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 4,
      "nombre": "Renata Aguilar Pérez"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "7874",
      "titular": "Renata Aguilar Pérez",
      "autorizacion": "AUTH-100149",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 2,
        "precioUnitario": 14850,
        "subtotal": 29700
      }
    ],
    "subtotal": 29700,
    "impuesto": 1277.1,
    "monto": 30977.1
  },
  {
    "_id": 150,
    "numComprobante": "INT-2026-000150",
    "fecha": ISODate("2026-10-14T19:34:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 2,
      "nombre": "Camila Fernández Duarte"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "7515",
      "titular": "Camila Fernández Duarte",
      "autorizacion": "AUTH-100150",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 3,
        "precioUnitario": 1120,
        "subtotal": 3360
      },
      {
        "idProducto": 11,
        "nombre": "Cerradura Biométrica Wi-Fi",
        "cantidad": 4,
        "precioUnitario": 3990,
        "subtotal": 15960
      }
    ],
    "subtotal": 19320,
    "impuesto": 830.76,
    "monto": 20150.76
  },
  {
    "_id": 151,
    "numComprobante": "INT-2026-000151",
    "fecha": ISODate("2026-10-25T16:35:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "9471",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100151",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      },
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 1,
        "precioUnitario": 2390,
        "subtotal": 2390
      },
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 4,
        "precioUnitario": 6250,
        "subtotal": 25000
      }
    ],
    "subtotal": 49970,
    "impuesto": 2148.71,
    "monto": 52118.71
  },
  {
    "_id": 152,
    "numComprobante": "INT-2026-000152",
    "fecha": ISODate("2026-10-28T18:03:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 2,
      "nombre": "InteliPro CDMX Polanco"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "3374",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100152",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 7,
        "nombre": "Micrófono Podcast USB-XLR",
        "cantidad": 1,
        "precioUnitario": 2650,
        "subtotal": 2650
      },
      {
        "idProducto": 14,
        "nombre": "Switch Administrable 8P PoE+",
        "cantidad": 4,
        "precioUnitario": 2890,
        "subtotal": 11560
      }
    ],
    "subtotal": 14210,
    "impuesto": 611.03,
    "monto": 14821.03
  },
  {
    "_id": 153,
    "numComprobante": "INT-2026-000153",
    "fecha": ISODate("2026-11-03T11:19:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 1,
      "nombre": "InteliPro Monterrey Valle"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3634",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100153",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 17,
        "nombre": "Mouse Ergonómico Precision 8K",
        "cantidad": 2,
        "precioUnitario": 1790,
        "subtotal": 3580
      },
      {
        "idProducto": 12,
        "nombre": "Kit Focos RGBW Smart (x4)",
        "cantidad": 4,
        "precioUnitario": 1120,
        "subtotal": 4480
      }
    ],
    "subtotal": 8060,
    "impuesto": 346.58,
    "monto": 8406.58
  },
  {
    "_id": 154,
    "numComprobante": "INT-2026-000154",
    "fecha": ISODate("2026-11-08T15:43:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "9487",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100154",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 6,
        "nombre": "Barra de Sonido Dolby Atmos",
        "cantidad": 1,
        "precioUnitario": 6890,
        "subtotal": 6890
      }
    ],
    "subtotal": 6890,
    "impuesto": 296.27,
    "monto": 7186.27
  },
  {
    "_id": 155,
    "numComprobante": "INT-2026-000155",
    "fecha": ISODate("2026-11-09T19:31:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 10,
      "nombre": "InteliPro San Luis Lomas"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "8188",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100155",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 3,
        "nombre": "Mini PC Workstation M4",
        "cantidad": 1,
        "precioUnitario": 14850,
        "subtotal": 14850
      },
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 4,
        "precioUnitario": 2190,
        "subtotal": 8760
      },
      {
        "idProducto": 2,
        "nombre": "Monitor Curvo Ultrawide 34\"",
        "cantidad": 2,
        "precioUnitario": 11290,
        "subtotal": 22580
      }
    ],
    "subtotal": 46190,
    "impuesto": 1986.17,
    "monto": 48176.17
  },
  {
    "_id": 156,
    "numComprobante": "INT-2026-000156",
    "fecha": ISODate("2026-11-14T14:44:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 6,
      "nombre": "InteliPro Puebla Angelópolis"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "7701",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100156",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 8,
        "nombre": "Webcam 4K HDR Autoframe",
        "cantidad": 2,
        "precioUnitario": 2190,
        "subtotal": 4380
      },
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 1,
        "precioUnitario": 2390,
        "subtotal": 2390
      }
    ],
    "subtotal": 6770,
    "impuesto": 291.11,
    "monto": 7061.11
  },
  {
    "_id": 157,
    "numComprobante": "INT-2026-000157",
    "fecha": ISODate("2026-11-22T17:55:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 1,
      "nombre": "Daniel Ramírez Ochoa"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 8,
      "nombre": "InteliPro Tijuana Río"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "3658",
      "titular": "Daniel Ramírez Ochoa",
      "autorizacion": "AUTH-100157",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 9,
        "nombre": "Hub Domótico Matter Central",
        "cantidad": 2,
        "precioUnitario": 1890,
        "subtotal": 3780
      }
    ],
    "subtotal": 3780,
    "impuesto": 162.54,
    "monto": 3942.54
  },
  {
    "_id": 158,
    "numComprobante": "INT-2026-000158",
    "fecha": ISODate("2026-11-22T18:42:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 3,
      "nombre": "Mateo Guzmán Solís"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 3,
      "nombre": "InteliPro Guadalajara Andares"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Mastercard",
      "ultimos4": "8610",
      "titular": "Mateo Guzmán Solís",
      "autorizacion": "AUTH-100158",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 16,
        "nombre": "Teclado Mecánico Low-Profile",
        "cantidad": 4,
        "precioUnitario": 2390,
        "subtotal": 9560
      }
    ],
    "subtotal": 9560,
    "impuesto": 411.08,
    "monto": 9971.08
  },
  {
    "_id": 159,
    "numComprobante": "INT-2026-000159",
    "fecha": ISODate("2026-11-23T19:22:00.000Z"),
    "tipoVenta": "Fisica",
    "cliente": {
      "idCliente": 900,
      "nombre": "Público en general"
    },
    "vendedor": {
      "idEmpleado": 7,
      "nombre": "Valeria Pech Gómez"
    },
    "tienda": {
      "idTienda": 7,
      "nombre": "InteliPro Mérida Altabrisa"
    },
    "formaPago": "Transferencia",
    "pago": {
      "metodo": "Transferencia",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 1,
        "nombre": "Laptop ProBook G14 OLED",
        "cantidad": 1,
        "precioUnitario": 21490,
        "subtotal": 21490
      },
      {
        "idProducto": 5,
        "nombre": "Audífonos ANC Studio Pro",
        "cantidad": 3,
        "precioUnitario": 4290,
        "subtotal": 12870
      }
    ],
    "subtotal": 34360,
    "impuesto": 1477.48,
    "monto": 35837.48
  },
  {
    "_id": 160,
    "numComprobante": "INT-2026-000160",
    "fecha": ISODate("2026-11-25T14:53:00.000Z"),
    "tipoVenta": "En linea",
    "cliente": {
      "idCliente": 5,
      "nombre": "Sebastián Lozano Rojas"
    },
    "vendedor": null,
    "tienda": {
      "idTienda": 9,
      "nombre": "InteliPro Cancún Marina"
    },
    "formaPago": "Tarjeta",
    "pago": {
      "metodo": "Tarjeta",
      "marca": "Visa",
      "ultimos4": "8441",
      "titular": "Sebastián Lozano Rojas",
      "autorizacion": "AUTH-100160",
      "estatus": "Aprobado"
    },
    "detalle": [
      {
        "idProducto": 15,
        "nombre": "NAS Cloud 2 Bahías Gigabit",
        "cantidad": 2,
        "precioUnitario": 6250,
        "subtotal": 12500
      }
    ],
    "subtotal": 12500,
    "impuesto": 537.5,
    "monto": 13037.5
  }
]);
print('✓ ventas: ' + bd.ventas.countDocuments() + ' documentos');

// contadores: 4 documentos
bd.contadores.insertMany([
  {
    "_id": "ventas",
    "seq": 160
  },
  {
    "_id": "clientes",
    "seq": 5
  },
  {
    "_id": "usuarios",
    "seq": 5
  },
  {
    "_id": "empleados",
    "seq": 12
  }
]);
print('✓ contadores: ' + bd.contadores.countDocuments() + ' documentos');

// ─── 3. Índices ────────────────────────────────────────────────────────────
bd.usuarios.createIndex({"correo":1}, {"unique":true});
bd.productos.createIndex({"categoria.idCategoria":1,"activo":1});
bd.inventario.createIndex({"idTienda":1,"idProducto":1}, {"unique":true});
bd.ventas.createIndex({"fecha":1});
bd.ventas.createIndex({"tienda.idTienda":1,"fecha":1});
bd.ventas.createIndex({"cliente.idCliente":1,"fecha":-1});
bd.ventas.createIndex({"numComprobante":1}, {"unique":true});
bd.estadisticasTiendas.createIndex({"tienda.idTienda":1,"periodo.fechaInicio":1,"periodo.fechaFin":1}, {"unique":true});
print('✓ Índices creados');

print('\nBase ' + NOMBRE_BD + ' lista. Conecta la app con MONGO_URI y MONGO_DB=' + NOMBRE_BD + ' en el archivo .env');
