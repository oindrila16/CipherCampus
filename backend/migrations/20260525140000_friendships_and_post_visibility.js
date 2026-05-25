/**
 * Friend requests + post visibility (public | friends).
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
    const hasVisibility = await knex.schema.hasColumn('posts', 'visibility');
    if (!hasVisibility) {
        await knex.schema.alterTable('posts', (table) => {
            table.string('visibility', 16).notNullable().defaultTo('public');
        });
    }

    const hasFriendRequests = await knex.schema.hasTable('friend_requests');
    if (hasFriendRequests) {
        // Recover from a failed run that created UNSIGNED columns (incompatible with users.id INT).
        await knex.schema.dropTable('friend_requests');
    }
    if (!(await knex.schema.hasTable('friend_requests'))) {
        await knex.schema.createTable('friend_requests', (table) => {
            table.increments('id').primary();
            // Match legacy signed INT on users.id (see document_shares migration).
            table.integer('requester_id').notNullable();
            table.integer('recipient_id').notNullable();
            table.string('status', 16).notNullable().defaultTo('pending');
            table.timestamp('created_at').defaultTo(knex.fn.now());
            table.timestamp('updated_at').defaultTo(knex.fn.now());
            table
                .foreign('requester_id')
                .references('users.id')
                .onDelete('CASCADE');
            table
                .foreign('recipient_id')
                .references('users.id')
                .onDelete('CASCADE');
            table.unique(['requester_id', 'recipient_id']);
            table.index(['recipient_id', 'status']);
            table.index(['requester_id', 'status']);
        });
    }
};

exports.down = async function down(knex) {
    await knex.schema.dropTableIfExists('friend_requests');
    const hasVisibility = await knex.schema.hasColumn('posts', 'visibility');
    if (hasVisibility) {
        await knex.schema.alterTable('posts', (table) => {
            table.dropColumn('visibility');
        });
    }
};
