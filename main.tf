provider "aws" {
  region = var.aws_region
}

# Dynamic AMI data source to find the latest Ubuntu 22.04 LTS
data "aws_ami" "ubuntu" {
  most_recent = true

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }

  owners = ["099720109477"] # Canonical
}

# Create a new AWS Key Pair using the provided public key variable
resource "aws_key_pair" "portfolio_key" {
  key_name   = "portfolio-deploy-key"
  public_key = var.public_key
}

resource "aws_security_group" "portfolio_sg" {
  name        = "portfolio_website_sg"
  description = "Allow HTTP, HTTPS, and SSH traffic"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 3001
    to_port     = 3001
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "portfolio_server" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t2.micro"
  
  key_name      = aws_key_pair.portfolio_key.key_name 

  vpc_security_group_ids = [aws_security_group.portfolio_sg.id]

  user_data = <<-EOF
              #!/bin/bash
              sudo apt-get update -y
              sudo apt-get install -y docker.io nginx certbot python3-certbot-nginx
              sudo systemctl start docker
              sudo systemctl enable docker
              
              # Run portfolio on port 3000
              sudo docker run -d --name portfolio-container -p 3000:3000 ${var.dockerhub_username}/anshuman-portfolio:latest
              
              # --- MONITORING STACK ---
              # 1. Node Exporter (Metrics collector)
              sudo docker run -d --name node-exporter --net="host" --pid="host" -v "/:/host:ro,rslave" quay.io/prometheus/node-exporter:latest --path.rootfs=/host
              
              # 2. Prometheus (Metrics database)
              cat <<EOT > /home/ubuntu/prometheus.yml
              global:
                scrape_interval: 15s
              scrape_configs:
                - job_name: 'node'
                  static_configs:
                    - targets: ['localhost:9100']
              EOT
              
              sudo docker run -d --name prometheus -p 9090:9090 --net="host" -v /home/ubuntu/prometheus.yml:/etc/prometheus/prometheus.yml prom/prometheus
              
              # 3. Grafana (Dashboard)
              sudo docker run -d --name grafana -p 3001:3000 \
                -e "GF_SERVER_DOMAIN=${var.duckdns_domain}.duckdns.org" \
                -e "GF_SERVER_ROOT_URL=%%(protocol)s://%%(domain)s:%%(http_port)s/grafana/" \
                -e "GF_SERVER_SERVE_FROM_SUB_PATH=true" \
                grafana/grafana-oss
              
              # Configure Nginx as a Reverse Proxy
              cat <<EOT | sudo tee /etc/nginx/sites-available/portfolio
              server {
                  listen 80;
                  server_name ${var.duckdns_domain}.duckdns.org;

                  location / {
                      proxy_pass http://localhost:3000;
                      proxy_set_header Host \$host;
                      proxy_set_header X-Real-IP \$remote_addr;
                      proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
                      proxy_set_header X-Forwarded-Proto \$scheme;
                  }
              }
              EOT

              sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
              sudo rm /etc/nginx/sites-enabled/default
              sudo systemctl restart nginx

              # DuckDNS Update Script
              echo "curl -k \"https://www.duckdns.org/update?domains=${var.duckdns_domain}&token=${var.duckdns_token}&ip=\"" > /home/ubuntu/duckdns.sh
              chmod +x /home/ubuntu/duckdns.sh
              /home/ubuntu/duckdns.sh

              # Add crontab for DuckDNS and Certbot Renewal
              (crontab -l 2>/dev/null; echo "*/5 * * * * /home/ubuntu/duckdns.sh >/dev/null 2>&1") | crontab -
              (crontab -l 2>/dev/null; echo "0 0 * * * sudo certbot renew --quiet") | crontab -
              EOF

  tags = {
    Name = "Anshuman-Portfolio-Server"
  }
}

output "public_ip" {
  value = aws_instance.portfolio_server.public_ip
}
