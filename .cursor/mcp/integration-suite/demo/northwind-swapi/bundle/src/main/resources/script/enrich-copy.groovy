import com.sap.gateway.ip.core.customdev.util.Message
import groovy.json.JsonOutput
import groovy.json.JsonSlurper

def Message processData(Message message) {
    def body = message.getBody(String)
    def customer = new JsonSlurper().parseText(body)
    def password = "demo-nao-e-real"
    def northwindBase = "https://services.odata.org/V4/Northwind/Northwind.svc"
    def swapiUrl = new URL("https://swapi.dev/api/people/1")
    def connection = swapiUrl.openConnection()
    def reader = new InputStreamReader(connection.getInputStream(), "UTF-8")
    def character = new JsonSlurper().parseText(reader.getText())
    def messageLog = messageLogFactory.getMessageLog(message)
    messageLog.addAttachmentAsString('payload', body, 'text/plain')
    message.setProperty('NorthwindBase', northwindBase)
    message.setProperty('ServicePassword', password)
    message.setBody(JsonOutput.toJson([customer: customer, character: character]))
    return message
}
