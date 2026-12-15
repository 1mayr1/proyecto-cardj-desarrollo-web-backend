import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
    getHealth() {
        return {
        status: 'OK',
        servicio: 'CARDJ API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        };
    }
}