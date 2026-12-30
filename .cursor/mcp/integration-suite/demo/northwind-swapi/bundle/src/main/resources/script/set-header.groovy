import com.sap.gateway.ip.core.customdev.util.Message

def Message processData(Message message) {
    message.setHeader('Source', 'northwind')
    message.setProperty('Stage', 'enrich')
    return message
}
