import com.sap.gateway.ip.core.customdev.util.Message
import groovy.json.JsonSlurper

def Message processData(Message message) {
    def body = message.getBody(String)
    def request = new JsonSlurper().parseText(body)
    message.setHeader('customerId', request.customerId)
    return message
}
