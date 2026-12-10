/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.up = async function(knex) {
    await knex.schema.createTable("appointments", (table) => {
         table.increments("id").primary(); // Identificador único.
         table.integer("barber_id").notNullable().references("id").inTable("users"); //Essa coluna referencia na tabela 'appointments', o id na tabela 'users'.
         table.integer("client_id").notNullable().references("id").inTable("users"); //Essa coluna referencia na tabela 'appointments', o id na tabela 'users'.
         table.integer("service_id").notNullable().references("id").inTable("services"); //Essa coluna referencia na tabela 'appointments', o id na tabela 'users'.
         table.date("appointment_date").notNullable();
         table.time("start_time").notNullable();
         table.time("end_time").notNullable();

         table.enum("status", ["pending", "confirmed", "completed", "canceled"]).notNullable().defaultTo("pending"); // Indica a situação do agendamento.

         table.timestamps(true, true); //created_at: registra a data e a hora em que o agendamento foi criado. E updated_at: registra a data e a hora da última atualização.
    });
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function(knex) {
  await knex.schema.dropTable("appointments");
};