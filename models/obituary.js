import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Obituary = sequelize.define('Obituary', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Name is required' },
      len: { args: [2, 100], msg: 'Name must be between 2 and 100 characters' }
    }
  },
  date_of_birth: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Date of birth is required' },
      isDate: { msg: 'Invalid date format for date of birth' }
    }
  },
  date_of_death: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Date of death is required' },
      isDate: { msg: 'Invalid date format for date of death' }
    }
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Obituary content is required' },
      len: { args: [10, 10000], msg: 'Content must be at least 10 characters long' }
    }
  },
  author: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Author name is required' },
      len: { args: [2, 100], msg: 'Author name must be between 2 and 100 characters' }
    }
  },
  submission_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  image_url: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  slug: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: {
      msg: 'This slug already exists'
    }
  }
}, {
  tableName: 'obituaries',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default Obituary;
