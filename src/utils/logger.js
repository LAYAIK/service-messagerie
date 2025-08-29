import winston from 'winston';
import { env } from 'process';
import pino from 'pino';

const { combine, timestamp, printf, colorize, errors } = winston.format;

// Format personnalisé pour les logs
const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});

// Configuration des transports
const transports = [
  new winston.transports.Console({
    format: combine(
      colorize(),
      timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      errors({ stack: true }),
      logFormat
    )
  })
];

// Si en production, ajouter aussi un transport fichier
if (env.NODE_ENV === 'production') {
  transports.push(
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: combine(
        timestamp(),
        errors({ stack: true }),
        winston.format.json()
      )
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
      format: combine(
        timestamp(),
        winston.format.json()
      )
    })
  );
}

// Création de l'instance logger
// const logger = winston.createLogger({
//   level: env.LOG_LEVEL || 'info',
//   transports,
//   exceptionHandlers: [
//     new winston.transports.File({ filename: 'logs/exceptions.log' })
//   ],
//   rejectionHandlers: [
//     new winston.transports.File({ filename: 'logs/rejections.log' })
//   ]
// });


const logger = pino({ 
    level: process.env.LOG_LEVEL || 'info',  // niveau de log, par défaut 'info'
    transport: {
        target: 'pino-pretty', // pour formater les logs de manière lisible
        options: {
            
            ignore: 'pid,hostname', // ignorer les informations de processus et d'hôte
            translateTime: 'SYS:standard', // pour afficher l'heure dans un format standard
            colorize: true  // pour colorer les logs dans la console
        }
    }
});

export default logger;