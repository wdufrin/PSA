from googleapiclient import discovery
from google.auth import default
import logging

logger = logging.getLogger("uvicorn")

class PSAService:
    def __init__(self):
        self.credentials, self.project_id = default()
        self.sql_admin = discovery.build('sqladmin', 'v1beta4', credentials=self.credentials)

    def get_sql_instances(self, project_id: str):
        """
        Lists Cloud SQL instances and checks for PSA and PSC configuration.
        """
        try:
            request = self.sql_admin.instances().list(project=project_id)
            response = request.execute()
            instances = response.get('items', [])
            
            sql_instances = []

            for instance in instances:
                name = instance.get('name')
                settings = instance.get('settings', {})
                ip_config = settings.get('ipConfiguration', {})
                
                # PSA Details
                private_network = ip_config.get('privateNetwork')
                psa_enabled = bool(private_network)
                
                # Check for Private IP assignment (PSA In Use)
                ip_addresses = instance.get('ipAddresses', [])
                private_ip = next((ip['ipAddress'] for ip in ip_addresses if ip.get('type') == 'PRIVATE'), None)
                psa_in_use = bool(private_ip)

                # PSC Details
                psc_config = ip_config.get('pscConfig', {})
                psc_enabled = psc_config.get('pscEnabled', False)
                allowed_projects = psc_config.get('allowedConsumerProjects', [])
                
                # PSC In Use: If enabled and active state (and potentially has allowed projects or explicit PSC IP if consumer)
                # For basic "in use", checking if it's enabled and the instance is runnable is a good start.
                # Also check if it has a DNS name which implies it's ready.
                psc_in_use = psc_enabled and instance.get('state') == 'RUNNABLE'

                sql_instances.append({
                    "name": name,
                    "region": instance.get('region'),
                    "status": instance.get('state'),
                    "database_version": instance.get('databaseVersion'),
                    "psa": {
                        "enabled": psa_enabled,
                        "in_use": psa_in_use,
                        "network": private_network,
                        "ip_address": private_ip
                    },
                    "psc": {
                        "enabled": psc_enabled,
                        "in_use": psc_in_use,
                        "allowed_projects": allowed_projects
                    }
                })

            return {
                "project_id": project_id,
                "sql_instances": sql_instances,
                "count": len(sql_instances)
            }

        except Exception as e:
            logger.error(f"Error fetching Cloud SQL instances: {e}")
            return {"error": str(e)}
