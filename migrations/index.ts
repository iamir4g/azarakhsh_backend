import * as migration_20261227_195822_initial from './20261227_195822_initial';
import * as migration_20261230_102526_shop_schema from './20261230_102526_shop_schema';

export const migrations = [
  {
    up: migration_20261227_195822_initial.up,
    down: migration_20261227_195822_initial.down,
    name: '20261227_195822_initial',
  },
  {
    up: migration_20261230_102526_shop_schema.up,
    down: migration_20261230_102526_shop_schema.down,
    name: '20261230_102526_shop_schema'
  },
];
