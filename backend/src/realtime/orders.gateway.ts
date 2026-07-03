import { Logger } from '@nestjs/common';
import { OnGatewayConnection, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

/**
 * Skeleton realtime gateway for order/print-job status updates. No auth is enforced here yet
 * (demo scope) - clients are expected to pass `restaurantId` in the Socket.io handshake query,
 * and are joined into a `restaurant:<id>` room so that `emitOrderStatusChanged` can broadcast
 * to just that restaurant's connected clients (waiter tablets, kitchen displays, etc).
 */
@WebSocketGateway({ cors: { origin: '*' } })
export class OrdersGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(OrdersGateway.name);

  handleConnection(client: Socket): void {
    const restaurantId = client.handshake.query.restaurantId;

    if (typeof restaurantId === 'string' && restaurantId.length > 0) {
      client.join(`restaurant:${restaurantId}`);
      this.logger.log(`Client ${client.id} joined room restaurant:${restaurantId}`);
    } else {
      this.logger.warn(`Client ${client.id} connected without a restaurantId handshake query param`);
    }
  }

  emitOrderStatusChanged(restaurantId: string, payload: unknown): void {
    this.server.to(`restaurant:${restaurantId}`).emit('order:status-changed', payload);
  }
}
