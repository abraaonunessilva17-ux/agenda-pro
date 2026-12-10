/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function(knex) {
  await knex.schema.createTable("users", (table) => {
    table.increments("id").primary(); // Identificador único.
    table.string("name", 150).notNullable(); // Nome do usuário.
    table.string("email", 150).notNullable().unique(); // E-mail único para login.
    table.string("password").notNullable(); // Senha armazenada com hash.
    table
      .enum("role", ["admin", "barber", "client"])
      .notNullable()
      .defaultTo("client"); // Define administrador, barbeiro ou cliente.
    table.boolean("active").notNullable().defaultTo(true); // Indica se a conta está ativa.
    table.timestamps(true, true); // Registra criação e atualização.
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTable("users");
};