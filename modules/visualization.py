import plotly.graph_objects as go
import plotly.express as px
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import json
from modules.database import db, Product, DemandForecast, InventoryTransaction

class DataVisualizer:
    def __init__(self):
        self.colors = {
            'primary': '#3498db',
            'secondary': '#2ecc71',
            'warning': '#f39c12',
            'danger': '#e74c3c',
            'info': '#17a2b8',
            'dark': '#2c3e50',
            'light': '#ecf0f1'
        }
    
    def generate_demand_chart(self, product_id=None, days=30):
        """Generate demand forecast chart"""
        if product_id:
            # Get specific product data
            product = Product.query.get(product_id)
            forecasts = DemandForecast.query.filter_by(product_id=product_id)\
                .filter(DemandForecast.forecast_date >= datetime.utcnow() - timedelta(days=days))\
                .order_by(DemandForecast.forecast_date).all()
            
            dates = [f.forecast_date.strftime('%Y-%m-%d') for f in forecasts]
            predictions = [f.predicted_demand for f in forecasts]
            
            # Get actual sales for comparison
            transactions = InventoryTransaction.query.filter_by(
                product_id=product_id,
                transaction_type='sale'
            ).filter(
                InventoryTransaction.transaction_date >= datetime.utcnow() - timedelta(days=days)
            ).all()
            
            actual_dates = [t.transaction_date.strftime('%Y-%m-%d') for t in transactions]
            actual_sales = [t.quantity for t in transactions]
        else:
            # Generate sample data
            dates = pd.date_range(start=datetime.utcnow() - timedelta(days=days), 
                                end=datetime.utcnow(), freq='D').strftime('%Y-%m-%d').tolist()
            predictions = np.random.randint(100, 500, len(dates)).tolist()
            actual_sales = [p * np.random.uniform(0.8, 1.2) for p in predictions]
            actual_dates = dates
        
        fig = go.Figure()
        
        # Add actual sales line
        fig.add_trace(go.Scatter(
            x=actual_dates,
            y=actual_sales,
            mode='lines+markers',
            name='Actual Sales',
            line=dict(color=self.colors['primary'], width=3),
            marker=dict(size=6)
        ))
        
        # Add forecast line
        fig.add_trace(go.Scatter(
            x=dates,
            y=predictions,
            mode='lines',
            name='AI Forecast',
            line=dict(color=self.colors['secondary'], width=3, dash='dash'),
            fillcolor='rgba(46, 204, 113, 0.2)',
            fill='tonexty'
        ))
        
        # Update layout
        fig.update_layout(
            title='Demand Forecast vs Actual Sales',
            xaxis_title='Date',
            yaxis_title='Units',
            hovermode='x unified',
            template='plotly_white',
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font=dict(family='Roboto, sans-serif'),
            legend=dict(
                orientation="h",
                yanchor="bottom",
                y=1.02,
                xanchor="right",
                x=1
            )
        )
        
        return fig.to_json()
    
    def generate_inventory_chart(self):
        """Generate inventory status chart"""
        products = Product.query.all()
        
        product_names = [p.name for p in products]
        current_stock = [p.current_stock for p in products]
        min_stock = [p.min_stock for p in products]
        max_stock = [p.max_stock for p in products]
        
        # Create color based on stock level
        colors = []
        for i, stock in enumerate(current_stock):
            ratio = stock / max_stock[i] if max_stock[i] > 0 else 0
            if stock <= min_stock[i]:
                colors.append(self.colors['danger'])
            elif ratio < 0.3:
                colors.append(self.colors['warning'])
            elif ratio > 0.9:
                colors.append(self.colors['info'])
            else:
                colors.append(self.colors['secondary'])
        
        fig = go.Figure()
        
        # Add current stock bars
        fig.add_trace(go.Bar(
            x=product_names,
            y=current_stock,
            name='Current Stock',
            marker_color=colors,
            text=current_stock,
            textposition='auto',
        ))
        
        # Add min stock line
        fig.add_trace(go.Scatter(
            x=product_names,
            y=min_stock,
            mode='lines',
            name='Min Stock',
            line=dict(color=self.colors['danger'], width=2, dash='dot')
        ))
        
        # Add max stock line
        fig.add_trace(go.Scatter(
            x=product_names,
            y=max_stock,
            mode='lines',
            name='Max Stock',
            line=dict(color=self.colors['info'], width=2, dash='dash')
        ))
        
        fig.update_layout(
            title='Inventory Status by Product',
            xaxis_title='Products',
            yaxis_title='Units',
            barmode='group',
            template='plotly_white',
            hovermode='x unified'
        )
        
        return fig.to_json()
    
    def generate_supply_chain_flow(self):
        """Generate supply chain flow visualization"""
        nodes = [
            {'id': 'Raw Material\nSuppliers', 'group': 1, 'level': 0, 'value': 100},
            {'id': 'Component\nManufacturers', 'group': 2, 'level': 1, 'value': 85},
            {'id': 'Assembly\nPlants', 'group': 3, 'level': 2, 'value': 70},
            {'id': 'Distribution\nCenters', 'group': 4, 'level': 3, 'value': 60},
            {'id': 'Regional\nWarehouses', 'group': 5, 'level': 4, 'value': 50},
            {'id': 'Retail\nStores', 'group': 6, 'level': 5, 'value': 40},
            {'id': 'End\nCustomers', 'group': 7, 'level': 6, 'value': 35}
        ]
        
        links = [
            {'source': 0, 'target': 1, 'value': 100},
            {'source': 1, 'target': 2, 'value': 85},
            {'source': 2, 'target': 3, 'value': 70},
            {'source': 3, 'target': 4, 'value': 60},
            {'source': 4, 'target': 5, 'value': 50},
            {'source': 5, 'target': 6, 'value': 40}
        ]
        
        node_x = []
        node_y = []
        node_text = []
        node_color = []
        
        for node in nodes:
            node_x.append(node['level'] * 150)
            node_y.append(np.random.uniform(-100, 100))
            node_text.append(f"{node['id']}<br>Value: {node['value']}")
            
            # Color based on group
            color_map = {
                1: self.colors['primary'],
                2: self.colors['secondary'],
                3: self.colors['warning'],
                4: self.colors['danger'],
                5: self.colors['info'],
                6: '#9b59b6',
                7: '#34495e'
            }
            node_color.append(color_map.get(node['group'], '#95a5a6'))
        
        edge_x = []
        edge_y = []
        
        for link in links:
            x0, y0 = node_x[link['source']], node_y[link['source']]
            x1, y1 = node_x[link['target']], node_y[link['target']]
            
            edge_x.extend([x0, x1, None])
            edge_y.extend([y0, y1, None])
        
        fig = go.Figure()
        
        # Add edges
        fig.add_trace(go.Scatter(
            x=edge_x,
            y=edge_y,
            mode='lines',
            line=dict(width=2, color='#bdc3c7'),
            hoverinfo='none',
            showlegend=False
        ))
        
        # Add nodes
        fig.add_trace(go.Scatter(
            x=node_x,
            y=node_y,
            mode='markers+text',
            marker=dict(
                size=40,
                color=node_color,
                line=dict(width=2, color='white')
            ),
            text=[n.split('\n')[0] for n in node_text],
            textposition="middle center",
            hovertext=node_text,
            hoverinfo='text',
            showlegend=False
        ))
        
        fig.update_layout(
            title='Supply Chain Flow Visualization',
            showlegend=False,
            hovermode='closest',
            template='plotly_white',
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            xaxis=dict(showgrid=False, zeroline=False, showticklabels=False),
            yaxis=dict(showgrid=False, zeroline=False, showticklabels=False),
            height=500
        )
        
        return fig.to_json()
    
    def generate_performance_metrics(self):
        """Generate performance metrics dashboard"""
        metrics = {
            'Inventory Turnover': {'value': 4.2, 'target': 5.0, 'trend': 'up'},
            'Forecast Accuracy': {'value': 87.5, 'target': 90.0, 'trend': 'up'},
            'On-Time Delivery': {'value': 94.3, 'target': 95.0, 'trend': 'up'},
            'Order Fill Rate': {'value': 96.8, 'target': 98.0, 'trend': 'stable'},
            'Supplier Reliability': {'value': 91.2, 'target': 95.0, 'trend': 'down'},
            'Production Efficiency': {'value': 88.7, 'target': 92.0, 'trend': 'up'}
        }
        
        categories = list(metrics.keys())
        values = [m['value'] for m in metrics.values()]
        targets = [m['target'] for m in metrics.values()]
        
        fig = go.Figure()
        
        # Add actual values
        fig.add_trace(go.Bar(
            x=categories,
            y=values,
            name='Actual',
            marker_color=self.colors['primary'],
            text=[f"{v}%" if i > 0 else f"{v}" for i, v in enumerate(values)],
            textposition='auto',
        ))
        
        # Add target line
        fig.add_trace(go.Scatter(
            x=categories,
            y=targets,
            mode='markers',
            name='Target',
            marker=dict(
                symbol='diamond',
                size=12,
                color=self.colors['danger'],
                line=dict(width=2, color='white')
            )
        ))
        
        fig.update_layout(
            title='Performance Metrics vs Targets',
            xaxis_title='Metrics',
            yaxis_title='Value',
            barmode='group',
            template='plotly_white',
            hovermode='x unified'
        )
        
        return fig.to_json()
    
    def generate_alert_distribution(self):
        """Generate alert distribution chart"""
        from modules.disruption_detection import get_disruption_stats
        
        stats = get_disruption_stats()
        
        # Severity distribution
        severity_labels = list(stats['severity_distribution'].keys())
        severity_values = list(stats['severity_distribution'].values())
        
        # Type distribution
        type_labels = list(stats['type_distribution'].keys())
        type_values = list(stats['type_distribution'].values())
        
        fig = go.Figure()
        
        # Severity pie chart
        fig.add_trace(go.Pie(
            labels=severity_labels,
            values=severity_values,
            name='By Severity',
            hole=0.4,
            domain=dict(x=[0, 0.45]),
            marker=dict(colors=[self.colors['danger'], self.colors['warning'], 
                              self.colors['secondary'], self.colors['info']])
        ))
        
        # Type bar chart
        fig.add_trace(go.Bar(
            x=type_labels,
            y=type_values,
            name='By Type',
            marker_color=self.colors['primary'],
            xaxis='x2',
            yaxis='y2'
        ))
        
        fig.update_layout(
            title='Disruption Alert Distribution',
            template='plotly_white',
            grid=dict(rows=1, columns=2, pattern='independent'),
            showlegend=True,
            legend=dict(x=1.0, y=1.0)
        )
        
        # Update axes for bar chart
        fig.update_layout(
            xaxis2=dict(domain=[0.55, 1.0]),
            yaxis2=dict(anchor='x2')
        )
        
        return fig.to_json()
    
    def generate_forecast_accuracy(self, product_id=None):
        """Generate forecast accuracy analysis"""
        if product_id:
            # Get product-specific data
            forecasts = DemandForecast.query.filter_by(product_id=product_id)\
                .order_by(DemandForecast.forecast_date.desc())\
                .limit(20).all()
            
            dates = [f.forecast_date.strftime('%Y-%m-%d') for f in forecasts][::-1]
            accuracy_scores = []
            
            for forecast in forecasts:
                # Calculate accuracy (simplified)
                actual = self._get_actual_sales(product_id, forecast.forecast_date)
                if actual > 0:
                    accuracy = 100 * (1 - abs(forecast.predicted_demand - actual) / actual)
                    accuracy_scores.append(min(100, max(0, accuracy)))
                else:
                    accuracy_scores.append(0)
        else:
            # Generate sample data
            dates = pd.date_range(start=datetime.utcnow() - timedelta(days=20), 
                                end=datetime.utcnow(), freq='D').strftime('%Y-%m-%d').tolist()
            accuracy_scores = np.random.uniform(70, 98, len(dates)).tolist()
        
        fig = go.Figure()
        
        fig.add_trace(go.Scatter(
            x=dates,
            y=accuracy_scores,
            mode='lines+markers',
            name='Accuracy %',
            line=dict(color=self.colors['secondary'], width=3),
            marker=dict(size=8),
            fill='tozeroy',
            fillcolor='rgba(46, 204, 113, 0.2)'
        ))
        
        # Add target line
        fig.add_hline(y=90, line_dash="dash", line_color=self.colors['danger'],
                     annotation_text="Target: 90%", 
                     annotation_position="bottom right")
        
        fig.update_layout(
            title='Forecast Accuracy Trend',
            xaxis_title='Date',
            yaxis_title='Accuracy %',
            template='plotly_white',
            hovermode='x unified',
            yaxis=dict(range=[0, 105])
        )
        
        return fig.to_json()
    
    def _get_actual_sales(self, product_id, date):
        """Get actual sales for a specific date"""
        # Simplified - in production, query actual sales data
        return np.random.randint(100, 500)

# Global visualizer instance
visualizer = DataVisualizer()

def generate_chart_data(chart_type, **kwargs):
    """Generate chart data based on type"""
    if chart_type == 'demand':
        return visualizer.generate_demand_chart(**kwargs)
    elif chart_type == 'inventory':
        return visualizer.generate_inventory_chart()
    elif chart_type == 'supply_chain':
        return visualizer.generate_supply_chain_flow()
    elif chart_type == 'performance':
        return visualizer.generate_performance_metrics()
    elif chart_type == 'alerts':
        return visualizer.generate_alert_distribution()
    elif chart_type == 'accuracy':
        return visualizer.generate_forecast_accuracy(**kwargs)
    else:
        return json.dumps({'error': 'Invalid chart type'})

def get_chart_config(chart_type):
    """Get configuration for different chart types"""
    configs = {
        'demand': {
            'title': 'Demand Forecast',
            'description': 'AI-predicted demand vs actual sales',
            'refresh_interval': 300  # 5 minutes
        },
        'inventory': {
            'title': 'Inventory Status',
            'description': 'Current stock levels with min/max thresholds',
            'refresh_interval': 600  # 10 minutes
        },
        'performance': {
            'title': 'Performance Metrics',
            'description': 'Key performance indicators vs targets',
            'refresh_interval': 900  # 15 minutes
        }
    }
    return configs.get(chart_type, {})