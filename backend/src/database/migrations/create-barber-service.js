/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.up = async function(knex) {
    await knex.schema.createTable("barber_services", (table) => {
          table.increments("id").primary(); // Identificador único.
          table.integer("barber_id").unsigned().notNullable().references("id").inTable("users"); //Essa coluna referencia na tabela 'barber_services', o id na tabela 'users'.
          table.integer("service_id").unsigned().notNullable().references("id").inTable("services"); //Essa coluna referencia na tabela 'barber_services', o id na tabela 'users'.

          table.unique(["barber_id", "service_id"]); //impede cadastrar duas vezes a mesma combinação de barbeiro e serviço.
    });
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTable("barber_services");
};