'use strict';

const config = require('../config/env');
const mongoRepository = require('./mongoRepository');
const { DemoStore } = require('../db/demoStore');

// Elige de dónde se leen y guardan los datos:
// - con MONGO_URI configurado: MongoDB Atlas (mongoRepository)
// - sin MONGO_URI: modo demo con un archivo JSON local (DemoStore), útil para probar sin internet
let activeRepository = null;

function getRepository() {
  if (activeRepository) return activeRepository;
  if (config.mongoUri) {
    activeRepository = mongoRepository;
  } else {
    activeRepository = new DemoStore();
  }
  return activeRepository;
}

// Permite cambiar el repositorio (se usa en las pruebas automáticas)
function setRepository(repo) {
  activeRepository = repo;
}

module.exports = { getRepository, setRepository };
