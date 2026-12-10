/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.up = async function(knex) {
    await knex.schema.createTable("services", (table) => {
        table.increments("id").primary(); // Identificador único.
        table.string("name").notNullable(); //Nome do serviço.
        table.string("description").notNullable(); //Descrição do serviço.
        table.decimal("price", 10, 2).notNullable(); //Preço do serviço.
        table.integer("duration").notNullable(); //Duração do serviço.
        table.boolean("active").notNullable().defaultTo(true); // Indica se o serviço está ativa.
        table.timestamps(true, true); //Cria automaticamente 'created_at' e 'updated_at' com horário atual por padrão

    });
}


/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTable("services");
};