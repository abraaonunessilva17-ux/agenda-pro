/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.up = async function(knex) {
    await knex.schema.createTable("blocked_times", (table) => {
        table.increments("id").primary(); //Identificador único.
        table.integer("barber_id").notNullable().references("id").inTable("users"); //Essa coluna referencia na tabela 'blocked-times', o id na tabela 'users'.
        table.timestamp("start_datetime", { useTz: true }).notNullable(); //Data e horário em que começa o bloqueio.
        table.timestamp("end_datetime", { useTz: true }).notNullable(); //Data e horário em que termina.

        table.string("reason").notNullable(); //Motivo do bloqueio.
        
    });
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTable("blocked_times");
};