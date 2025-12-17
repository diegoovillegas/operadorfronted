import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { Servicios } from 'src/app/services/servicios';
import { Domicilio } from 'src/app/services/domicilio';
import { Clientes } from 'src/app/services/clientes';

@Component({
  selector: 'app-pedidosr',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  standalone: false
})
export class PedidosPage implements OnInit {

  serviciosAsignados: any[] = [];
  estadosServicio: any[] = [];

  constructor(
    private apiser: Servicios,
    private alertCtrl: AlertController,
    private apidom: Domicilio,
    
  ) {}

  ngOnInit() {
    this.cargarAsignados();
    this.cargarEstados();
  }

  ionViewWillEnter() {
    this.cargarAsignados();
  }

  // 🔵 Servicios asignados al operador
  async cargarAsignados() {
    try {
      const res: any = await this.apiser.verservicioasignados();
      this.serviciosAsignados = res.data?.data || [];
    } catch (error) {
      console.error('Error cargando asignados', error);
    }
  }

  // 🔵 Estados (para encontrar Surtido)
  async cargarEstados(): Promise<void> {
  try {
    const res: any = await this.apidom.getestadoservicio();
    this.estadosServicio = res?.data?.data ?? [];
  } catch (error) {
    console.error('❌ Error cargando estados de servicio', error);
    this.estadosServicio = [];
  }
}


  // 🟢 Marcar como surtido
  async agregarASurtido(servicio: any) {

    const servicioId =
      servicio.documentId ||
      servicio.id ||
      servicio?.attributes?.documentId;

    if (!servicioId) return;

    const estadoSurtido = this.estadosServicio.find(
      e => e.tipo === 'Surtido' || e.attributes?.tipo === 'Surtido'
    );

    if (!estadoSurtido) {
      const alert = await this.alertCtrl.create({
        header: 'Error',
        message: 'No existe el estado Surtido',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const data = {
      estado_servicio: estadoSurtido.documentId || estadoSurtido.id,
      fecha_surtido: new Date().toISOString()
    };

    try {
      await this.apiser.editarservicio(servicioId, data);

      const alert = await this.alertCtrl.create({
        header: 'Correcto',
        message: 'Servicio enviado a surtido',
        buttons: ['OK']
      });
      await alert.present();

      // 🔄 refrescar lista
      this.cargarAsignados();

    } catch (error) {
      console.error('Error al surtir', error);
    }
  }
}
