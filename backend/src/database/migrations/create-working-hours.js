/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.up = async function(knex) {
    await knex.schema.createTable("working_hours", (table) => {
         table.increments("id").primary(); //Identificador único.
         table.integer("barber_id").notNullable().references("id").inTable("users"); //Essa coluna referencia na tabela 'working_hours', o id na tabela 'users'.
         table.integer("day_of_week").notNullable();

         table.time("start_time").notNullable(); //	Início do expediente.
         table.time("end_time").notNullable(); //Fim do expediente.

         table.unique(["barber_id", "day_of_week"]); //Impede que o mesmo barbeiro tenha dois registros para o mesmo dia.
    }); 
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTable("working_hours");
};

